package com.task.med.service.review;

import com.task.med.dto.review.CreateReviewRequest;
import com.task.med.dto.review.ReviewDto;
import com.task.med.entity.appointment.Appointment;
import com.task.med.entity.appointment.AppointmentStatus;
import com.task.med.entity.doctor.Doctor;
import com.task.med.entity.user.Role;
import com.task.med.entity.user.User;
import com.task.med.repository.appointment.AppointmentRepository;
import com.task.med.repository.review.ReviewRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReviewServiceTest {

    @Mock
    private ReviewRepository reviewRepository;

    @Mock
    private AppointmentRepository appointmentRepository;

    @InjectMocks
    private ReviewService reviewService;

    private User patient;
    private Appointment completedAppointment;

    @BeforeEach
    void setUp() {
        patient = new User("patient@test.local", "hash", "Иван", "Пациентов",
                null, null, Role.PATIENT, false);
        patient.setId(11L);
        Doctor doctor = new Doctor();
        doctor.setId(7L);
        doctor.setFirstName("Врач");
        doctor.setLastName("Тестовый");
        completedAppointment = new Appointment(doctor, patient, LocalDateTime.now().minusDays(1));
        completedAppointment.setId(42L);
        completedAppointment.setStatus(AppointmentStatus.COMPLETED);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(patient, null));
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createsReviewForPatientsCompletedAppointment() {
        when(appointmentRepository.findById(42L)).thenReturn(Optional.of(completedAppointment));
        when(reviewRepository.existsByAppointmentId(42L)).thenReturn(false);
        when(reviewRepository.save(any())).thenAnswer(invocation -> {
            var review = invocation.getArgument(0, com.task.med.entity.review.Review.class);
            review.setId(9L);
            return review;
        });

        ReviewDto result = reviewService.create(request(42L));

        assertEquals(9L, result.id());
        assertEquals(7L, result.doctorId());
        assertEquals(42L, result.appointmentId());
        assertEquals("Пациентов И.", result.patientName());
        assertEquals(5, result.rating());
        assertEquals(true, result.published());
    }

    @Test
    void rejectsReviewForAnotherPatientsAppointment() {
        User anotherPatient = new User();
        anotherPatient.setId(99L);
        completedAppointment.setUser(anotherPatient);
        when(appointmentRepository.findById(42L)).thenReturn(Optional.of(completedAppointment));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> reviewService.create(request(42L)));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        verify(reviewRepository, never()).save(any());
    }

    @Test
    void rejectsReviewBeforeAppointmentIsCompleted() {
        completedAppointment.setStatus(AppointmentStatus.CONFIRMED);
        when(appointmentRepository.findById(42L)).thenReturn(Optional.of(completedAppointment));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> reviewService.create(request(42L)));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verify(reviewRepository, never()).existsByAppointmentId(42L);
    }

    @Test
    void rejectsSecondReviewForSameAppointment() {
        when(appointmentRepository.findById(42L)).thenReturn(Optional.of(completedAppointment));
        when(reviewRepository.existsByAppointmentId(42L)).thenReturn(true);

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> reviewService.create(request(42L)));

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verify(reviewRepository, never()).save(any());
    }

    private CreateReviewRequest request(Long appointmentId) {
        CreateReviewRequest request = new CreateReviewRequest();
        request.setAppointmentId(appointmentId);
        request.setRating(5);
        request.setText("Всё прошло хорошо");
        return request;
    }
}
