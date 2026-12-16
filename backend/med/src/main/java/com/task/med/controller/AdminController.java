package com.task.med.controller;

import com.task.med.dto.AuthResponse;
import com.task.med.dto.CreateAdminRequest;
import com.task.med.dto.CreateDoctorRequest;
import com.task.med.entity.Doctor;
import com.task.med.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AuthService authService;

    public AdminController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/admins")
    public AuthResponse createAdmin(@Valid @RequestBody CreateAdminRequest request) {
        return authService.createAdmin(request);
    }

    @PostMapping("/doctors")
    public Doctor createDoctor(@Valid @RequestBody CreateDoctorRequest request) {
        return authService.createDoctor(request);
    }
}