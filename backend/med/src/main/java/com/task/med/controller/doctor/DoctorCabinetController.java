package com.task.med.controller.doctor;

import com.task.med.dto.appointment.DoctorAppointmentDto;
import com.task.med.dto.medicalrecord.MedicalRecordDto;
import com.task.med.dto.medicalrecord.SaveMedicalRecordRequest;
import com.task.med.service.doctor.DoctorCabinetService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/doctor")
public class DoctorCabinetController {

    private final DoctorCabinetService doctorCabinetService;

    public DoctorCabinetController(DoctorCabinetService doctorCabinetService) {
        this.doctorCabinetService = doctorCabinetService;
    }

    @GetMapping("/appointments")
    public List<DoctorAppointmentDto> appointments(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return doctorCabinetService.myAppointments(from, to);
    }

    @PostMapping("/appointments/{id}/confirm")
    public DoctorAppointmentDto confirm(@PathVariable Long id) {
        return doctorCabinetService.confirm(id);
    }

    @PostMapping("/appointments/{id}/cancel")
    public DoctorAppointmentDto cancel(@PathVariable Long id) {
        return doctorCabinetService.cancel(id);
    }

    @PostMapping("/appointments/{id}/medical-record")
    public MedicalRecordDto saveRecord(@PathVariable Long id,
                                       @Valid @RequestBody SaveMedicalRecordRequest req) {
        return doctorCabinetService.saveMedicalRecord(id, req);
    }

    @GetMapping("/appointments/{id}/medical-record")
    public MedicalRecordDto getRecord(@PathVariable Long id) {
        return doctorCabinetService.getMedicalRecord(id);
    }
}