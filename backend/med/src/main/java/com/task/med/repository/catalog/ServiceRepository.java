package com.task.med.repository.catalog;

import com.task.med.entity.catalog.Service;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceRepository extends JpaRepository<Service, Long> {
    List<Service> findByCategoryId(Long categoryId);
    boolean existsByCategoryId(Long categoryId);
}