package com.task.med.service.review;

import com.task.med.dto.review.CreateReviewRequest;
import com.task.med.dto.doctor.DoctorRatingDto;
import com.task.med.dto.review.ReviewDto;
import com.task.med.entity.appointment.Appointment;
import com.task.med.entity.appointment.AppointmentStatus;
import com.task.med.entity.review.Review;
import com.task.med.entity.user.User;
import com.task.med.repository.appointment.AppointmentRepository;
import com.task.med.repository.review.ReviewRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final AppointmentRepository appointmentRepository;

    public ReviewService(ReviewRepository reviewRepository,
                         AppointmentRepository appointmentRepository) {
        this.reviewRepository = reviewRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Transactional
    public ReviewDto create(CreateReviewRequest req) {
        User current = currentUser();

        Appointment a = appointmentRepository.findById(req.getAppointmentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Приём не найден"));

        if (!a.getUser().getId().equals(current.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Это не ваш приём");
        }
        if (a.getStatus() != AppointmentStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Отзыв можно оставить только после завершённого приёма");
        }
        if (reviewRepository.existsByAppointmentId(a.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Отзыв по этому приёму уже оставлен");
        }

        Review r = new Review(a, current, a.getDoctor(), req.getRating(), req.getText());
        r.setPublished(true);
        return toDto(reviewRepository.save(r));
    }

    public List<ReviewDto> myReviews() {
        User current = currentUser();
        return reviewRepository.findByPatientIdOrderByCreatedAtDesc(current.getId())
                .stream().map(this::toDto).toList();
    }

    public List<ReviewDto> doctorPublishedReviews(Long doctorId) {
        return reviewRepository.findByDoctorIdAndIsPublishedTrueOrderByCreatedAtDesc(doctorId)
                .stream().map(this::toDto).toList();
    }

    public DoctorRatingDto doctorRating(Long doctorId) {
        Double avg = reviewRepository.averageRating(doctorId);
        long count = reviewRepository.countPublished(doctorId);
        return new DoctorRatingDto(avg == null ? 0.0 : avg, count);
    }

    public List<ReviewDto> adminAllReviews() {
        return reviewRepository.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(this::toDto).toList();
    }

    @Transactional
    public ReviewDto setPublished(Long reviewId, boolean published) {
        Review r = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Отзыв не найден"));
        r.setPublished(published);
        return toDto(reviewRepository.save(r));
    }

    @Transactional
    public void delete(Long reviewId) {
        Review r = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Отзыв не найден"));
        reviewRepository.delete(r);
    }

    private User currentUser() {
        return (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    private ReviewDto toDto(Review r) {
        User p = r.getPatient();
        String patientName = p.getLastName() + " " + p.getFirstName().charAt(0) + ".";
        return new ReviewDto(
                r.getId(),
                r.getDoctor().getId(),
                r.getAppointment().getId(),
                patientName,
                r.getRating(),
                r.getText(),
                r.isPublished(),
                r.getCreatedAt()
        );
    }
}