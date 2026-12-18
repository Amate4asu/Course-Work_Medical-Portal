package com.task.med.service.doctor;

import com.task.med.dto.medicalrecord.MedicalRecordDto;
import com.task.med.dto.medicalrecord.SaveMedicalRecordRequest;
import com.task.med.entity.appointment.Appointment;
import com.task.med.entity.appointment.AppointmentStatus;
import com.task.med.entity.doctor.Doctor;
import com.task.med.entity.medicalrecord.MedicalRecord;
import com.task.med.entity.notification.NotificationType;
import com.task.med.entity.user.Role;
import com.task.med.entity.user.User;
import com.task.med.repository.appointment.AppointmentRepository;
import com.task.med.repository.doctor.DoctorRepository;
import com.task.med.repository.medicalrecord.MedicalRecordRepository;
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

import java.time.LocalDateTime;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DoctorCabinetServiceTest {

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private DoctorRepository doctorRepository;

    @Mock
    private MedicalRecordRepository medicalRecordRepository;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private DoctorCabinetService doctorCabinetService;

    private User doctorUser;
    private User patient;
    private Doctor doctor;
    private Appointment appointment;

    @BeforeEach
    void setUp() {
        doctorUser = new User("doctor@test.local", "hash", "Врач", "Тестовый",
                null, null, Role.DOCTOR, false);
        doctorUser.setId(3L);
        patient = new User("patient@test.local", "hash", "Иван", "Пациентов",
                null, null, Role.PATIENT, false);
        patient.setId(11L);
        doctor = new Doctor("Врач", "Тестовый", null, "Терапевт",
                null, null, doctorUser);
        doctor.setId(7L);
        appointment = new Appointment(doctor, patient, LocalDateTime.now().minusHours(1));
        appointment.setId(42L);
        appointment.setStatus(AppointmentStatus.CONFIRMED);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(doctorUser, null));
        when(doctorRepository.findByUserId(3L)).thenReturn(Optional.of(doctor));
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void savingMedicalRecordCompletesAppointmentAndNotifiesPatient() {
        when(appointmentRepository.findById(42L)).thenReturn(Optional.of(appointment));
        when(medicalRecordRepository.findByAppointmentId(42L)).thenReturn(Optional.empty());
        when(medicalRecordRepository.save(any(MedicalRecord.class))).thenAnswer(invocation -> {
            MedicalRecord record = invocation.getArgument(0);
            record.setId(15L);
            return record;
        });
        when(appointmentRepository.save(appointment)).thenReturn(appointment);

        MedicalRecordDto result = doctorCabinetService.saveMedicalRecord(42L, recordRequest());

        assertEquals(15L, result.id());
        assertEquals(42L, result.appointmentId());
        assertEquals("ОРВИ", result.diagnosis());
        assertEquals(AppointmentStatus.COMPLETED, appointment.getStatus());
        verify(appointmentRepository).save(appointment);
        verify(notificationService).notify(eq(patient),
                eq(NotificationType.MEDICAL_RECORD_ADDED), anyString(), anyString());
    }

    @Test
    void doctorCannotEditAnotherDoctorsAppointment() {
        Doctor anotherDoctor = new Doctor();
        anotherDoctor.setId(99L);
        appointment.setDoctor(anotherDoctor);
        when(appointmentRepository.findById(42L)).thenReturn(Optional.of(appointment));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> doctorCabinetService.saveMedicalRecord(42L, recordRequest()));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        verify(medicalRecordRepository, never()).save(any(MedicalRecord.class));
    }

    @Test
    void cannotCreateMedicalRecordForCancelledAppointment() {
        appointment.setStatus(AppointmentStatus.CANCELLED);
        when(appointmentRepository.findById(42L)).thenReturn(Optional.of(appointment));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> doctorCabinetService.saveMedicalRecord(42L, recordRequest()));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verify(medicalRecordRepository, never()).save(any(MedicalRecord.class));
    }

    private SaveMedicalRecordRequest recordRequest() {
        SaveMedicalRecordRequest request = new SaveMedicalRecordRequest();
        request.setComplaints("Кашель");
        request.setDiagnosis("ОРВИ");
        request.setPrescription("Покой");
        return request;
    }
}
