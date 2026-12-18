package com.task.med.service.appointment;

import com.task.med.dto.appointment.SlotDto;
import com.task.med.entity.appointment.Appointment;
import com.task.med.entity.appointment.AppointmentStatus;
import com.task.med.entity.doctor.Doctor;
import com.task.med.entity.schedule.Schedule;
import com.task.med.repository.appointment.AppointmentRepository;
import com.task.med.repository.doctor.DoctorRepository;
import com.task.med.repository.schedule.ScheduleRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SlotServiceTest {

    @Mock
    private ScheduleRepository scheduleRepository;

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private DoctorRepository doctorRepository;

    @InjectMocks
    private SlotService slotService;

    @Test
    void createsSlotsAndExcludesCancelledAppointmentsFromBusyTimes() {
        Long doctorId = 7L;
        Doctor doctor = new Doctor();
        doctor.setId(doctorId);
        LocalDate date = LocalDate.now().plusDays(1);
        Schedule schedule = new Schedule(doctor, date.getDayOfWeek(),
                LocalTime.of(9, 0), LocalTime.of(10, 0), 30);
        Appointment pending = appointment(doctor, date.atTime(9, 0), AppointmentStatus.PENDING);
        Appointment cancelled = appointment(doctor, date.atTime(9, 30), AppointmentStatus.CANCELLED);
        when(doctorRepository.findById(doctorId)).thenReturn(Optional.of(doctor));
        when(scheduleRepository.findByDoctorIdAndWeekdayOrderByStartTimeAsc(
                doctorId, date.getDayOfWeek())).thenReturn(List.of(schedule));
        when(appointmentRepository.findByDoctorIdAndDateTimeBetween(
                doctorId, date.atStartOfDay(), date.plusDays(1).atStartOfDay()))
                .thenReturn(List.of(pending, cancelled));

        List<SlotDto> slots = slotService.slotsForDate(doctorId, date);

        assertEquals(2, slots.size());
        assertEquals(date.atTime(9, 0), slots.get(0).dateTime());
        assertEquals(false, slots.get(0).available());
        assertEquals(date.atTime(9, 30), slots.get(1).dateTime());
        assertEquals(true, slots.get(1).available());
    }

    @Test
    void returnsNoSlotsWhenDoctorHasNoScheduleOnThatWeekday() {
        Doctor doctor = new Doctor();
        doctor.setId(7L);
        LocalDate date = LocalDate.now().plusDays(1);
        when(doctorRepository.findById(7L)).thenReturn(Optional.of(doctor));
        when(scheduleRepository.findByDoctorIdAndWeekdayOrderByStartTimeAsc(
                7L, date.getDayOfWeek())).thenReturn(List.of());

        assertEquals(List.of(), slotService.slotsForDate(7L, date));
        verify(appointmentRepository, never())
                .findByDoctorIdAndDateTimeBetween(7L, date.atStartOfDay(), date.plusDays(1).atStartOfDay());
    }

    @Test
    void rejectsPastDatesBeforeQueryingDoctor() {
        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> slotService.slotsForDate(7L, LocalDate.now().minusDays(1)));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verify(doctorRepository, never()).findById(7L);
    }

    private Appointment appointment(Doctor doctor, java.time.LocalDateTime dateTime,
                                    AppointmentStatus status) {
        Appointment appointment = new Appointment(doctor, null, dateTime);
        appointment.setStatus(status);
        return appointment;
    }
}
