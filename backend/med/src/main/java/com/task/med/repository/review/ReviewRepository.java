package com.task.med.repository.review;

import com.task.med.entity.review.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    Optional<Review> findByAppointmentId(Long appointmentId);
    boolean existsByAppointmentId(Long appointmentId);
    List<Review> findByDoctorIdAndIsPublishedTrueOrderByCreatedAtDesc(Long doctorId);
    List<Review> findByPatientIdOrderByCreatedAtDesc(Long patientId);
    List<Review> findByDoctorIdOrderByCreatedAtDesc(Long doctorId);

    @Query("select coalesce(avg(r.rating), 0) from Review r where r.doctor.id = :doctorId and r.isPublished = true")
    Double averageRating(@Param("doctorId") Long doctorId);

    @Query("select count(r) from Review r where r.doctor.id = :doctorId and r.isPublished = true")
    long countPublished(@Param("doctorId") Long doctorId);
}