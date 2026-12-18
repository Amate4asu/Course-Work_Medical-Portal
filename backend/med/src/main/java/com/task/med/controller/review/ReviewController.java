package com.task.med.controller.review;

import com.task.med.dto.review.CreateReviewRequest;
import com.task.med.dto.doctor.DoctorRatingDto;
import com.task.med.dto.review.ReviewDto;
import com.task.med.service.review.ReviewService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping("/api/reviews")
    public ReviewDto create(@Valid @RequestBody CreateReviewRequest req) {
        return reviewService.create(req);
    }

    @GetMapping("/api/patient/reviews")
    public List<ReviewDto> myReviews() {
        return reviewService.myReviews();
    }

    @GetMapping("/api/doctors/{doctorId}/reviews")
    public List<ReviewDto> doctorReviews(@PathVariable Long doctorId) {
        return reviewService.doctorPublishedReviews(doctorId);
    }

    @GetMapping("/api/doctors/{doctorId}/rating")
    public DoctorRatingDto doctorRating(@PathVariable Long doctorId) {
        return reviewService.doctorRating(doctorId);
    }
}