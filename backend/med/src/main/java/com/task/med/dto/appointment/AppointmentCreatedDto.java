package com.task.med.dto.appointment;

import com.task.med.entity.appointment.AppointmentStatus;

import java.time.LocalDateTime;

public record AppointmentCreatedDto(
        Long id,
        Long doctorId,
        LocalDateTime dateTime,
        AppointmentStatus status
) {}
