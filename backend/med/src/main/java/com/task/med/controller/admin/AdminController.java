package com.task.med.controller.admin;

import com.task.med.dto.appointment.AdminAppointmentDto;
import com.task.med.dto.admin.AdminStatsDto;
import com.task.med.dto.admin.AdminUserDto;
import com.task.med.dto.admin.AssignServicesRequest;
import com.task.med.dto.auth.AuthResponse;
import com.task.med.dto.catalog.CategoryDto;
import com.task.med.dto.admin.CreateAdminRequest;
import com.task.med.dto.catalog.CreateCategoryRequest;
import com.task.med.dto.doctor.CreateDoctorRequest;
import com.task.med.dto.catalog.CreateServiceRequest;
import com.task.med.dto.review.ReviewDto;
import com.task.med.dto.catalog.ServiceDto;
import com.task.med.dto.doctor.UpdateDoctorRequest;
import com.task.med.dto.catalog.UpdateServiceRequest;
import com.task.med.entity.doctor.Doctor;
import com.task.med.service.auth.AuthService;
import com.task.med.service.doctor.DoctorService;
import com.task.med.service.review.ReviewService;
import com.task.med.service.catalog.ServiceCatalogService;
import com.task.med.service.admin.AdminService;
import com.task.med.service.admin.ReportPdfService;

import jakarta.validation.Valid;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AuthService authService;
    private final DoctorService doctorService;
    private final ServiceCatalogService serviceCatalogService;
    private final ReviewService reviewService;
    private final AdminService adminService;
    private final ReportPdfService reportPdfService;

    public AdminController(AuthService authService,
                           DoctorService doctorService,
                           ServiceCatalogService serviceCatalogService,
                           ReviewService reviewService,
                           AdminService adminService,
                           ReportPdfService reportPdfService) {
        this.authService = authService;
        this.doctorService = doctorService;
        this.serviceCatalogService = serviceCatalogService;
        this.reviewService = reviewService;
        this.adminService = adminService;
        this.reportPdfService = reportPdfService;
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

    @PostMapping("/categories")
    public CategoryDto createCategory(@Valid @RequestBody CreateCategoryRequest req) {
        return serviceCatalogService.createCategory(req);
    }

    @DeleteMapping("/categories/{id}")
    public void deleteCategory(@PathVariable Long id) {
        serviceCatalogService.deleteCategory(id);
    }

    @PostMapping("/services")
    public ServiceDto createService(@Valid @RequestBody CreateServiceRequest req) {
        return serviceCatalogService.createService(req);
    }

    @PutMapping("/services/{id}")
    public ServiceDto updateService(@PathVariable Long id,
                                    @Valid @RequestBody UpdateServiceRequest req) {
        return serviceCatalogService.updateService(id, req);
    }

    @DeleteMapping("/services/{id}")
    public void deleteService(@PathVariable Long id) {
        serviceCatalogService.deleteService(id);
    }

    @PutMapping("/doctors/{id}/services")
    public Doctor assignServices(@PathVariable Long id,
                                @Valid @RequestBody AssignServicesRequest req) {
        return doctorService.assignServices(id, req.getServiceIds());
    }

    @GetMapping("/reviews")
    public List<ReviewDto> allReviews() {
        return reviewService.adminAllReviews();
    }

    @PutMapping("/reviews/{id}/publish")
    public ReviewDto publish(@PathVariable Long id) {
        return reviewService.setPublished(id, true);
    }

    @PutMapping("/reviews/{id}/hide")
    public ReviewDto hide(@PathVariable Long id) {
        return reviewService.setPublished(id, false);
    }

    @DeleteMapping("/reviews/{id}")
    public void deleteReview(@PathVariable Long id) {
        reviewService.delete(id);
    }

    @GetMapping("/users")
    public List<AdminUserDto> users(@RequestParam(required = false) String role) {
        return adminService.users(role);
    }

    @PutMapping("/users/{id}/block")
    public AdminUserDto block(@PathVariable Long id) {
        return adminService.setActive(id, false);
    }

    @PutMapping("/users/{id}/unblock")
    public AdminUserDto unblock(@PathVariable Long id) {
        return adminService.setActive(id, true);
    }

    @GetMapping("/appointments")
    public List<AdminAppointmentDto> appointments(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String status) {
        return adminService.appointments(from, to, status);
    }

    @PostMapping("/appointments/{id}/cancel")
    public AdminAppointmentDto cancelAppointment(@PathVariable Long id) {
        return adminService.cancelAppointment(id);
    }

    @GetMapping("/stats")
    public AdminStatsDto stats() {
        return adminService.stats();
    }

    @GetMapping(value = "/reports/summary.pdf", produces = "application/pdf")
    public ResponseEntity<byte[]> downloadReport() {
        AdminStatsDto stats = adminService.stats();
        List<AdminAppointmentDto> appointments = adminService.appointments(null, null, null);
        byte[] pdf = reportPdfService.buildReport(stats, appointments);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(
                ContentDisposition.attachment()
                        .filename("medportal-report.pdf")
                        .build()
        );
        return new ResponseEntity<>(pdf, headers, HttpStatus.OK);
    }
}