package com.task.med.repository.appointment;

import com.task.med.entity.appointment.Appointment;
import com.task.med.entity.appointment.AppointmentStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    boolean existsByDoctorIdAndDateTime(Long doctorId, LocalDateTime dateTime);
    List<Appointment> findByUserIdOrderByDateTimeAsc(Long userId);
    boolean existsByDoctorId(Long doctorId);
    List<Appointment> findByDoctorIdAndDateTimeBetween(
        Long doctorId, LocalDateTime from, LocalDateTime to);
    List<Appointment> findByDoctorIdOrderByDateTimeAsc(Long doctorId);
    List<Appointment> findByDoctorIdAndDateTimeBetweenOrderByDateTimeAsc(
            Long doctorId, LocalDateTime from, LocalDateTime to);
    List<Appointment> findByDateTimeBetweenOrderByDateTimeAsc(LocalDateTime from, LocalDateTime to);
    List<Appointment> findByStatusAndReminderSentFalseAndDateTimeBetween(
        AppointmentStatus status, LocalDateTime from, LocalDateTime to);
}