package com.task.med.service.notification;

import com.task.med.dto.notification.NotificationDto;
import com.task.med.service.email.EmailService;
import com.task.med.entity.notification.Notification;
import com.task.med.entity.notification.NotificationType;
import com.task.med.entity.user.User;
import com.task.med.repository.notification.NotificationRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final EmailService emailService;

    public NotificationService(NotificationRepository notificationRepository,
                               EmailService emailService) {
        this.notificationRepository = notificationRepository;
        this.emailService = emailService;
    }

    @Transactional
    public void notify(User user, NotificationType type, String title, String body) {
        notificationRepository.save(new Notification(user, type, title, body));
        if (user.isActive() && user.getEmail() != null) {
            emailService.send(user.getEmail(), title, body);
        }
    }

    public List<NotificationDto> myNotifications() {
        User current = currentUser();
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(current.getId())
                .stream().map(this::toDto).toList();
    }

    public long unreadCount() {
        User current = currentUser();
        return notificationRepository.countByUserIdAndIsReadFalse(current.getId());
    }

    @Transactional
    public void markAllRead() {
        User current = currentUser();
        List<Notification> list = notificationRepository.findByUserIdOrderByCreatedAtDesc(current.getId());
        list.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(list);
    }

    private User currentUser() {
        return (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    private NotificationDto toDto(Notification n) {
        return new NotificationDto(
                n.getId(), n.getType().name(), n.getTitle(), n.getBody(),
                n.isRead(), n.getCreatedAt()
        );
    }
}