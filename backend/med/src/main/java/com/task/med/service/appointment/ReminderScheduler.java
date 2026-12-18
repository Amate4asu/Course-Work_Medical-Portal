package com.task.med.service.appointment;

import com.task.med.service.notification.NotificationService;
import com.task.med.entity.appointment.Appointment;
import com.task.med.entity.appointment.AppointmentStatus;
import com.task.med.entity.notification.NotificationType;
import com.task.med.repository.appointment.AppointmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class ReminderScheduler {

    private static final Logger log = LoggerFactory.getLogger(ReminderScheduler.class);

    private final AppointmentRepository appointmentRepository;
    private final NotificationService notificationService;

    public ReminderScheduler(AppointmentRepository appointmentRepository,
                             NotificationService notificationService) {
        this.appointmentRepository = appointmentRepository;
        this.notificationService = notificationService;
    }

    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void sendReminders() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime to = now.plusHours(24);

        List<Appointment> upcoming = appointmentRepository
                .findByStatusAndReminderSentFalseAndDateTimeBetween(
                        AppointmentStatus.CONFIRMED, now, to);

        for (Appointment a : upcoming) {
            String doctorName = a.getDoctor().getLastName() + " " + a.getDoctor().getFirstName();
            notificationService.notify(
                    a.getUser(),
                    NotificationType.APPOINTMENT_REMINDER,
                    "Напоминание о приёме",
                    "Напоминаем: приём к врачу " + doctorName + " " + a.getDateTime()
                            + ". Кабинет: " + a.getDoctor().getCabinet()
            );
            a.setReminderSent(true);
        }
        appointmentRepository.saveAll(upcoming);
        if (!upcoming.isEmpty()) {
            log.info("Отправлено напоминаний: {}", upcoming.size());
        }
    }
}