package com.task.med.controller.patient;

import com.task.med.dto.appointment.PatientAppointmentDto;
import com.task.med.dto.medicalrecord.PatientMedicalRecordDto;
import com.task.med.service.patient.PatientCabinetService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patient")
public class PatientCabinetController {

    private final PatientCabinetService patientCabinetService;

    public PatientCabinetController(PatientCabinetService patientCabinetService) {
        this.patientCabinetService = patientCabinetService;
    }

    @GetMapping("/appointments")
    public List<PatientAppointmentDto> appointments() {
        return patientCabinetService.myAppointments();
    }

    @PostMapping("/appointments/{id}/cancel")
    public PatientAppointmentDto cancel(@PathVariable Long id) {
        return patientCabinetService.cancel(id);
    }

    @GetMapping("/medical-records")
    public List<PatientMedicalRecordDto> medicalRecords() {
        return patientCabinetService.myMedicalRecords();
    }
}