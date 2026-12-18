package com.task.med.dto.appointment;

import java.time.LocalDateTime;

public record AdminAppointmentDto(
        Long id,
        String patientName,
        String patientEmail,
        String doctorName,
        LocalDateTime dateTime,
        String status,
        LocalDateTime createdAt
) {}