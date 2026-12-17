package com.task.med.dto;

import com.task.med.entity.AppointmentStatus;

import java.time.LocalDateTime;

public record AppointmentCreatedDto(
        Long id,
        Long doctorId,
        LocalDateTime dateTime,
        AppointmentStatus status
) {}
