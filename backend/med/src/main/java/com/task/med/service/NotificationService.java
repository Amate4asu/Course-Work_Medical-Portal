package com.task.med.service;

import com.task.med.dto.NotificationDto;
import com.task.med.entity.Notification;
import com.task.med.entity.NotificationType;
import com.task.med.entity.User;
import com.task.med.repository.NotificationRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public void notify(User user, NotificationType type, String title, String body) {
        notificationRepository.save(new Notification(user, type, title, body));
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