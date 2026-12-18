package com.task.med.dto.appointment;

import java.time.LocalDateTime;

public record PatientAppointmentDto(
        Long id,
        Long doctorId,
        String doctorName,
        String doctorSpecialization,
        String doctorCabinet,
        LocalDateTime dateTime,
        String status,
        boolean hasMedicalRecord
) {}