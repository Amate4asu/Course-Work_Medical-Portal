package com.task.med.service;

import com.task.med.dto.PatientAppointmentDto;
import com.task.med.dto.PatientMedicalRecordDto;
import com.task.med.entity.*;
import com.task.med.repository.AppointmentRepository;
import com.task.med.repository.MedicalRecordRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PatientCabinetService {

    private final AppointmentRepository appointmentRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final NotificationService notificationService;

    public PatientCabinetService(AppointmentRepository appointmentRepository,
                                 MedicalRecordRepository medicalRecordRepository,
                                 NotificationService notificationService) {
        this.appointmentRepository = appointmentRepository;
        this.medicalRecordRepository = medicalRecordRepository;
        this.notificationService = notificationService;
    }

    public List<PatientAppointmentDto> myAppointments() {
        User current = currentUser();
        return appointmentRepository.findByUserIdOrderByDateTimeAsc(current.getId())
                .stream().map(this::toDto).toList();
    }

    @Transactional
    public PatientAppointmentDto cancel(Long appointmentId) {
        User current = currentUser();
        Appointment a = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Приём не найден"));
        if (!a.getUser().getId().equals(current.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Это не ваша запись");
        }
        if (a.getStatus() == AppointmentStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Завершённый приём нельзя отменить");
        }
        if (a.getStatus() == AppointmentStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Приём уже отменён");
        }
        if (a.getDateTime().isBefore(LocalDateTime.now().plusHours(2))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Отменить запись можно не позднее чем за 2 часа до приёма");
        }
        a.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(a);

        if (a.getDoctor().getUser() != null) {
            notificationService.notify(a.getDoctor().getUser(), NotificationType.APPOINTMENT_CANCELLED,
                    "Пациент отменил запись",
                    "Пациент " + current.getLastName() + " " + current.getFirstName()
                            + " отменил приём на " + a.getDateTime());
        }
        return toDto(a);
    }

    public List<PatientMedicalRecordDto> myMedicalRecords() {
        User current = currentUser();
        return medicalRecordRepository.findByPatientIdOrderByCreatedAtDesc(current.getId())
                .stream().map(this::toRecordDto).toList();
    }

    private User currentUser() {
        return (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    private PatientAppointmentDto toDto(Appointment a) {
        Doctor d = a.getDoctor();
        String doctorName = (d.getLastName() + " " + d.getFirstName()).trim();
        boolean hasRecord = medicalRecordRepository.findByAppointmentId(a.getId()).isPresent();
        return new PatientAppointmentDto(
                a.getId(),
                d.getId(),
                doctorName,
                d.getSpecialization(),
                d.getCabinet(),
                a.getDateTime(),
                a.getStatus().name(),
                hasRecord
        );
    }

    private PatientMedicalRecordDto toRecordDto(MedicalRecord r) {
        Doctor d = r.getDoctor();
        String doctorName = (d.getLastName() + " " + d.getFirstName()).trim();
        return new PatientMedicalRecordDto(
                r.getId(),
                r.getAppointment().getId(),
                doctorName,
                r.getDiagnosis(),
                r.getPrescription(),
                r.getRecommendations(),
                r.getComplaints(),
                r.getAnamnesis(),
                r.getObjectiveStatus(),
                r.getCreatedAt()
        );
    }
}