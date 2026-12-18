package com.task.med.dto.medicalrecord;

import java.time.LocalDateTime;

public record MedicalRecordDto(
        Long id,
        Long appointmentId,
        Long patientId,
        String patientName,
        String doctorName,
        String complaints,
        String anamnesis,
        String objectiveStatus,
        String diagnosis,
        String prescription,
        String recommendations,
        LocalDateTime createdAt
) {}