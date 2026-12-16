package com.task.med.appointment;

import com.task.med.appointment.dto.CreateAppointmentRequest;
import jakarta.validation.Valid;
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
    public Appointment create(@Valid @RequestBody CreateAppointmentRequest req) {
        return appointmentService.create(req);
    }

    @GetMapping("/my")
    public List<Appointment> my() {
        return appointmentService.myAppointments();
    }
}