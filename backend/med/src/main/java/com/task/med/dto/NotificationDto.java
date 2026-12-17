package com.task.med.dto;

import java.time.LocalDateTime;

public record NotificationDto(
        Long id,
        String type,
        String title,
        String body,
        boolean read,
        LocalDateTime createdAt
) {}