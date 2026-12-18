package com.task.med.service.appointment;

import com.task.med.dto.appointment.CreateAppointmentRequest;
import com.task.med.dto.appointment.AppointmentCreatedDto;
import com.task.med.dto.appointment.SlotDto;
import com.task.med.service.notification.NotificationService;
import com.task.med.entity.appointment.Appointment;
import com.task.med.entity.appointment.AppointmentStatus;
import com.task.med.entity.doctor.Doctor;
import com.task.med.entity.notification.NotificationType;
import com.task.med.entity.user.User;
import com.task.med.repository.appointment.AppointmentRepository;
import com.task.med.repository.doctor.DoctorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;


import java.time.LocalDateTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final SlotService slotService;
    private final NotificationService notificationService;
    public AppointmentService(AppointmentRepository appointmentRepository,
                              DoctorRepository doctorRepository,
                              SlotService slotService,
                              NotificationService notificationService) {
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.slotService = slotService;
        this.notificationService = notificationService;
    }

    @Transactional
    public AppointmentCreatedDto create(CreateAppointmentRequest req) {
        User current = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Doctor doctor = doctorRepository.findById(req.getDoctorId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Врач не найден"));

        LocalDateTime dt = req.getDateTime();
        if (dt == null || !dt.isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Нельзя записаться на прошедшее время");
        }

        List<SlotDto> slots = slotService.slotsForDate(doctor.getId(), dt.toLocalDate());
        boolean slotExists = slots.stream().anyMatch(s -> s.dateTime().equals(dt));
        if (!slotExists) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Время не входит в расписание врача");
        }
        boolean available = slots.stream()
                .anyMatch(s -> s.dateTime().equals(dt) && s.available());
        if (!available) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Слот уже занят");
        }

        Appointment appt = new Appointment(doctor, current, dt);
        appt.setStatus(AppointmentStatus.PENDING);
        Appointment saved = appointmentRepository.save(appt);
        notificationService.notify(
                doctor.getUser(),
                NotificationType.APPOINTMENT_CREATED,
                "Новая запись",
                "Пациент " + current.getLastName() + " " + current.getFirstName()
                        + " записался на " + dt
        );

        notificationService.notify(
                current,
                NotificationType.APPOINTMENT_CREATED,
                "Вы записаны",
                "Запись к врачу " + doctor.getLastName() + " " + doctor.getFirstName()
                        + " на " + dt + " создана и ожидает подтверждения."
        );
        return new AppointmentCreatedDto(
                saved.getId(),
                doctor.getId(),
                saved.getDateTime(),
                saved.getStatus()
        );
    }

    public List<Appointment> myAppointments() {
        User current = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return appointmentRepository.findByUserIdOrderByDateTimeAsc(current.getId());
    }
}