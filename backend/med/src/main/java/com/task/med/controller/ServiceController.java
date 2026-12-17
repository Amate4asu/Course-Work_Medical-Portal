package com.task.med.controller;

import com.task.med.dto.CategoryDto;
import com.task.med.dto.ServiceDto;
import com.task.med.service.ServiceCatalogService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ServiceController {

    private final ServiceCatalogService serviceCatalogService;

    public ServiceController(ServiceCatalogService serviceCatalogService) {
        this.serviceCatalogService = serviceCatalogService;
    }

    @GetMapping("/categories")
    public List<CategoryDto> categories() {
        return serviceCatalogService.categories();
    }

    @GetMapping("/services")
    public List<ServiceDto> services(@RequestParam(required = false) Long categoryId) {
        return serviceCatalogService.services(categoryId);
    }
}