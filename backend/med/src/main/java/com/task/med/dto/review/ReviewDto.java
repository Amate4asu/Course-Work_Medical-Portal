package com.task.med.dto.review;

import java.time.LocalDateTime;

public record ReviewDto(
        Long id,
        Long doctorId,
        Long appointmentId,
        String patientName,
        Integer rating,
        String text,
        boolean published,
        LocalDateTime createdAt
) {}