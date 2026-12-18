package com.task.med.dto.medicalrecord;

import java.time.LocalDateTime;

public record PatientMedicalRecordDto(
        Long id,
        Long appointmentId,
        String doctorName,
        String diagnosis,
        String prescription,
        String recommendations,
        String complaints,
        String anamnesis,
        String objectiveStatus,
        LocalDateTime createdAt
) {}