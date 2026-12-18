package com.task.med.controller.appointment;

import com.task.med.dto.appointment.CreateAppointmentRequest;
import com.task.med.dto.appointment.AppointmentCreatedDto;
import com.task.med.entity.appointment.Appointment;
import com.task.med.service.appointment.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AppointmentCreatedDto create(@Valid @RequestBody CreateAppointmentRequest req) {
        return appointmentService.create(req);
    }

    @GetMapping("/my")
    public List<Appointment> my() {
        return appointmentService.myAppointments();
    }
}