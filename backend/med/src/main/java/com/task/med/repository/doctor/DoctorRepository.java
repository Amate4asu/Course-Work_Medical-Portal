package com.task.med.repository.doctor;

import com.task.med.entity.doctor.Doctor;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findByUserId(Long userId);

    @EntityGraph(attributePaths = {"services", "services.category"})
    Optional<Doctor> findWithServicesById(Long id);

    @EntityGraph(attributePaths = {"services", "services.category"})
    @Override
    List<Doctor> findAll();
}