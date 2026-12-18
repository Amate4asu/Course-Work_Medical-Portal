package com.task.med.service.appointment;

import com.task.med.dto.appointment.AppointmentCreatedDto;
import com.task.med.dto.appointment.CreateAppointmentRequest;
import com.task.med.dto.appointment.SlotDto;
import com.task.med.entity.appointment.Appointment;
import com.task.med.entity.appointment.AppointmentStatus;
import com.task.med.entity.doctor.Doctor;
import com.task.med.entity.notification.NotificationType;
import com.task.med.entity.user.Role;
import com.task.med.entity.user.User;
import com.task.med.repository.appointment.AppointmentRepository;
import com.task.med.repository.doctor.DoctorRepository;
import com.task.med.service.notification.NotificationService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AppointmentServiceTest {

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private DoctorRepository doctorRepository;

    @Mock
    private SlotService slotService;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private AppointmentService appointmentService;

    private User patient;
    private Doctor doctor;

    @BeforeEach
    void setUp() {
        patient = new User("patient@test.local", "hash", "Иван", "Пациентов",
                null, null, Role.PATIENT, false);
        patient.setId(11L);
        doctor = new Doctor();
        doctor.setId(7L);
        doctor.setFirstName("Врач");
        doctor.setLastName("Тестовый");
        User doctorUser = new User("doctor@test.local", "hash", "Врач", "Тестовый",
                null, null, Role.DOCTOR, false);
        doctor.setUser(doctorUser);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(patient, null));
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createsAppointmentForAvailableSlotAndNotifiesBothUsers() {
        LocalDateTime dateTime = LocalDate.now().plusDays(1).atTime(10, 0);
        when(doctorRepository.findById(7L)).thenReturn(Optional.of(doctor));
        when(slotService.slotsForDate(7L, dateTime.toLocalDate()))
                .thenReturn(List.of(new SlotDto(dateTime, true)));
        when(appointmentRepository.save(any(Appointment.class))).thenAnswer(invocation -> {
            Appointment appointment = invocation.getArgument(0);
            appointment.setId(42L);
            return appointment;
        });

        AppointmentCreatedDto result = appointmentService.create(request(dateTime));

        assertEquals(42L, result.id());
        assertEquals(7L, result.doctorId());
        assertEquals(dateTime, result.dateTime());
        assertEquals(AppointmentStatus.PENDING, result.status());
        verify(notificationService).notify(eq(doctor.getUser()),
                eq(NotificationType.APPOINTMENT_CREATED), anyString(), anyString());
        verify(notificationService).notify(eq(patient),
                eq(NotificationType.APPOINTMENT_CREATED), anyString(), anyString());
    }

    @Test
    void rejectsAlreadyOccupiedSlotWithoutSavingOrNotifying() {
        LocalDateTime dateTime = LocalDate.now().plusDays(1).atTime(10, 0);
        when(doctorRepository.findById(7L)).thenReturn(Optional.of(doctor));
        when(slotService.slotsForDate(7L, dateTime.toLocalDate()))
                .thenReturn(List.of(new SlotDto(dateTime, false)));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> appointmentService.create(request(dateTime)));

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verify(appointmentRepository, never()).save(any(Appointment.class));
        verifyNoInteractions(notificationService);
    }

    @Test
    void rejectsDateTimeOutsideDoctorSchedule() {
        LocalDateTime dateTime = LocalDate.now().plusDays(1).atTime(10, 0);
        when(doctorRepository.findById(7L)).thenReturn(Optional.of(doctor));
        when(slotService.slotsForDate(7L, dateTime.toLocalDate())).thenReturn(List.of());

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> appointmentService.create(request(dateTime)));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verify(appointmentRepository, never()).save(any(Appointment.class));
        verifyNoInteractions(notificationService);
    }

    @Test
    void rejectsPastAppointmentBeforeLoadingSlots() {
        LocalDateTime dateTime = LocalDateTime.now().minusMinutes(1);
        when(doctorRepository.findById(7L)).thenReturn(Optional.of(doctor));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> appointmentService.create(request(dateTime)));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verifyNoInteractions(slotService, appointmentRepository, notificationService);
    }

    private CreateAppointmentRequest request(LocalDateTime dateTime) {
        CreateAppointmentRequest request = new CreateAppointmentRequest();
        request.setDoctorId(7L);
        request.setDateTime(dateTime);
        return request;
    }
}
