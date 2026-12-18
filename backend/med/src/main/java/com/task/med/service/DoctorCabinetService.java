package com.task.med.service;

import com.task.med.dto.DoctorAppointmentDto;
import com.task.med.dto.MedicalRecordDto;
import com.task.med.dto.SaveMedicalRecordRequest;
import com.task.med.entity.*;
import com.task.med.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class DoctorCabinetService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final NotificationService notificationService;

    public DoctorCabinetService(AppointmentRepository appointmentRepository,
                                DoctorRepository doctorRepository,
                                MedicalRecordRepository medicalRecordRepository,
                                NotificationService notificationService) {
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.medicalRecordRepository = medicalRecordRepository;
        this.notificationService = notificationService;
    }

    public List<DoctorAppointmentDto> myAppointments(LocalDate from, LocalDate to) {
        Doctor doctor = currentDoctor();

        List<Appointment> list;
        if (from != null && to != null) {
            list = appointmentRepository.findByDoctorIdAndDateTimeBetweenOrderByDateTimeAsc(
                    doctor.getId(), from.atStartOfDay(), to.plusDays(1).atStartOfDay());
        } else {
            list = appointmentRepository.findByDoctorIdOrderByDateTimeAsc(doctor.getId());
        }
        return list.stream().map(this::toDto).toList();
    }

    @Transactional
    public DoctorAppointmentDto confirm(Long appointmentId) {
        Appointment a = getOwnedAppointment(appointmentId);
        if (a.getStatus() != AppointmentStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Подтвердить можно только ожидающий приём");
        }
        a.setStatus(AppointmentStatus.CONFIRMED);
        notificationService.notify(a.getUser(), NotificationType.APPOINTMENT_CONFIRMED,
            "Приём подтверждён",
            "Ваш приём " + a.getDateTime() + " подтверждён врачом.");
        return toDto(appointmentRepository.save(a));
    }

    @Transactional
    public DoctorAppointmentDto cancel(Long appointmentId) {
        Appointment a = getOwnedAppointment(appointmentId);
        if (a.getStatus() == AppointmentStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Завершённый приём нельзя отменить");
        }
        a.setStatus(AppointmentStatus.CANCELLED);
        notificationService.notify(a.getUser(), NotificationType.APPOINTMENT_CANCELLED,
            "Приём отменён",
            "Приём " + a.getDateTime() + " отменён врачом.");
        return toDto(appointmentRepository.save(a));
    }

    @Transactional
    public MedicalRecordDto saveMedicalRecord(Long appointmentId, SaveMedicalRecordRequest req) {
        Appointment a = getOwnedAppointment(appointmentId);

        if (a.getStatus() == AppointmentStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Нельзя заполнить карту по отменённому приёму");
        }

        MedicalRecord record = medicalRecordRepository.findByAppointmentId(appointmentId)
                .orElseGet(() -> new MedicalRecord(a, a.getUser(), a.getDoctor()));

        record.setComplaints(req.getComplaints());
        record.setAnamnesis(req.getAnamnesis());
        record.setObjectiveStatus(req.getObjectiveStatus());
        record.setDiagnosis(req.getDiagnosis());
        record.setPrescription(req.getPrescription());
        record.setRecommendations(req.getRecommendations());
        medicalRecordRepository.save(record);

        a.setStatus(AppointmentStatus.COMPLETED);
        appointmentRepository.save(a);

        notificationService.notify(a.getUser(), NotificationType.MEDICAL_RECORD_ADDED,
            "Медкарта заполнена",
            "По приёму " + a.getDateTime() + " добавлена запись в медкарту.");

        return toRecordDto(record, a);
    }

    public MedicalRecordDto getMedicalRecord(Long appointmentId) {
        Appointment a = getOwnedAppointment(appointmentId);
        MedicalRecord record = medicalRecordRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Медкарта не заполнена"));
        return toRecordDto(record, a);
    }

    private Appointment getOwnedAppointment(Long appointmentId) {
        Doctor doctor = currentDoctor();
        Appointment a = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Приём не найден"));
        if (!a.getDoctor().getId().equals(doctor.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Это не ваш приём");
        }
        return a;
    }

    private Doctor currentDoctor() {
        User current = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return doctorRepository.findByUserId(current.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Профиль врача не найден"));
    }

    private DoctorAppointmentDto toDto(Appointment a) {
        User p = a.getUser();
        String patientName = (p.getLastName() + " " + p.getFirstName()
                + (p.getMiddleName() != null ? " " + p.getMiddleName() : "")).trim();
        boolean hasRecord = medicalRecordRepository.findByAppointmentId(a.getId()).isPresent();
        return new DoctorAppointmentDto(
                a.getId(),
                p.getId(),
                patientName,
                p.getPhone(),
                a.getDateTime(),
                a.getStatus().name(),
                null,
                null,
                hasRecord
        );
    }

    private MedicalRecordDto toRecordDto(MedicalRecord r, Appointment a) {
        User p = a.getUser();
        String patientName = (p.getLastName() + " " + p.getFirstName()).trim();
        String doctorName = (r.getDoctor().getLastName() + " " + r.getDoctor().getFirstName()).trim();
        return new MedicalRecordDto(
                r.getId(), a.getId(), p.getId(), patientName, doctorName,
                r.getComplaints(), r.getAnamnesis(), r.getObjectiveStatus(),
                r.getDiagnosis(), r.getPrescription(), r.getRecommendations(),
                r.getCreatedAt()
        );
    }
}