package com.task.med.dto;

import java.time.LocalDateTime;

public record DoctorAppointmentDto(
        Long id,
        Long patientId,
        String patientName,
        String patientPhone,
        LocalDateTime dateTime,
        String status,
        Long serviceId,
        String serviceName,
        boolean hasMedicalRecord
) {}