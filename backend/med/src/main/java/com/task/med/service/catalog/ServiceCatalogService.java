package com.task.med.service.catalog;

import com.task.med.dto.catalog.CategoryDto;
import com.task.med.dto.catalog.CreateCategoryRequest;
import com.task.med.dto.catalog.CreateServiceRequest;
import com.task.med.dto.catalog.ServiceDto;
import com.task.med.dto.catalog.UpdateServiceRequest;
import com.task.med.entity.catalog.Category;
import com.task.med.entity.catalog.Service;
import com.task.med.repository.catalog.CategoryRepository;
import com.task.med.repository.catalog.ServiceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@org.springframework.stereotype.Service
public class ServiceCatalogService {

    private final CategoryRepository categoryRepository;
    private final ServiceRepository serviceRepository;

    public ServiceCatalogService(CategoryRepository categoryRepository,
                                 ServiceRepository serviceRepository) {
        this.categoryRepository = categoryRepository;
        this.serviceRepository = serviceRepository;
    }

    public List<CategoryDto> categories() {
        return categoryRepository.findAll().stream()
                .map(c -> new CategoryDto(c.getId(), c.getName()))
                .toList();
    }

    public List<ServiceDto> services(Long categoryId) {
        List<Service> list = categoryId == null
                ? serviceRepository.findAll()
                : serviceRepository.findByCategoryId(categoryId);
        return list.stream().map(this::toDto).toList();
    }

    @Transactional
    public CategoryDto createCategory(CreateCategoryRequest req) {
        if (categoryRepository.existsByName(req.getName())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Категория уже существует");
        }
        Category c = categoryRepository.save(new Category(req.getName()));
        return new CategoryDto(c.getId(), c.getName());
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Категория не найдена"));
        if (serviceRepository.existsByCategoryId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Нельзя удалить категорию, пока к ней привязаны услуги"
            );
        }
        categoryRepository.delete(category);
    }

    @Transactional
    public ServiceDto createService(CreateServiceRequest req) {
        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Категория не найдена"));
        Service s = new Service(req.getName(), req.getDescription(), req.getPrice(),
                req.getDurationMin(), category);
        return toDto(serviceRepository.save(s));
    }

    @Transactional
    public ServiceDto updateService(Long id, UpdateServiceRequest req) {
        Service s = serviceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Услуга не найдена"));
        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Категория не найдена"));
        s.setName(req.getName());
        s.setDescription(req.getDescription());
        s.setPrice(req.getPrice());
        s.setDurationMin(req.getDurationMin());
        s.setCategory(category);
        return toDto(serviceRepository.save(s));
    }

    @Transactional
    public void deleteService(Long id) {
        Service s = serviceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Услуга не найдена"));
        s.getDoctors().forEach(d -> d.getServices().remove(s));
        serviceRepository.delete(s);
    }

    private ServiceDto toDto(Service s) {
        return new ServiceDto(
                s.getId(), s.getName(), s.getDescription(),
                s.getPrice(), s.getDurationMin(),
                s.getCategory().getId(), s.getCategory().getName()
        );
    }
}