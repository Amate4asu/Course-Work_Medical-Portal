package com.task.med.controller;

import com.task.med.dto.AuthResponse;
import com.task.med.dto.CreateAdminRequest;
import com.task.med.dto.CreateDoctorRequest;
import com.task.med.dto.UpdateDoctorRequest;
import com.task.med.entity.Doctor;
import com.task.med.service.AuthService;
import com.task.med.service.DoctorService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AuthService authService;
    private final DoctorService doctorService;

    public AdminController(AuthService authService, DoctorService doctorService) {
        this.authService = authService;
        this.doctorService = doctorService;
    }

    @PostMapping("/admins")
    public AuthResponse createAdmin(@Valid @RequestBody CreateAdminRequest request) {
        return authService.createAdmin(request);
    }

    @PostMapping("/doctors")
    public Doctor createDoctor(@Valid @RequestBody CreateDoctorRequest request) {
        return authService.createDoctor(request);
    }

    @PutMapping("/doctors/{id}")
    public Doctor updateDoctor(@PathVariable Long id,
                               @Valid @RequestBody UpdateDoctorRequest request) {
        return doctorService.update(id, request);
    }

    @DeleteMapping("/doctors/{id}")
    public void deleteDoctor(@PathVariable Long id) {
        doctorService.delete(id);
    }
}