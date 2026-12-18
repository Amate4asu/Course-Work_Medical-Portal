package com.task.med.service.admin;

import com.task.med.dto.appointment.AdminAppointmentDto;
import com.task.med.dto.admin.AdminStatsDto;
import com.task.med.dto.admin.AdminUserDto;
import com.task.med.entity.appointment.Appointment;
import com.task.med.entity.appointment.AppointmentStatus;
import com.task.med.entity.doctor.Doctor;
import com.task.med.entity.review.Review;
import com.task.med.entity.user.Role;
import com.task.med.entity.user.User;
import com.task.med.repository.appointment.AppointmentRepository;
import com.task.med.repository.doctor.DoctorRepository;
import com.task.med.repository.review.ReviewRepository;
import com.task.med.repository.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final ReviewRepository reviewRepository;

    public AdminService(UserRepository userRepository,
                        DoctorRepository doctorRepository,
                        AppointmentRepository appointmentRepository,
                        ReviewRepository reviewRepository) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.reviewRepository = reviewRepository;
    }

    public List<AdminUserDto> users(String role) {
        List<User> list = userRepository.findAll();
        if (role != null && !role.isBlank()) {
            Role r = Role.valueOf(role.toUpperCase());
            list = list.stream().filter(u -> u.getRole() == r).toList();
        }
        return list.stream()
                .sorted(Comparator.comparing(User::getCreatedAt).reversed())
                .map(this::toUserDto).toList();
    }

    @Transactional
    public AdminUserDto setActive(Long userId, boolean active) {
        User u = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Пользователь не найден"));
        u.setActive(active);
        return toUserDto(userRepository.save(u));
    }

    public List<AdminAppointmentDto> appointments(LocalDate from, LocalDate to, String status) {
        List<Appointment> list;
        if (from != null && to != null) {
            list = appointmentRepository.findByDateTimeBetweenOrderByDateTimeAsc(
                    from.atStartOfDay(), to.plusDays(1).atStartOfDay());
        } else {
            list = appointmentRepository.findAll();
        }
        if (status != null && !status.isBlank()) {
            AppointmentStatus st = AppointmentStatus.valueOf(status.toUpperCase());
            list = list.stream().filter(a -> a.getStatus() == st).toList();
        }
        return list.stream()
                .sorted(Comparator.comparing(Appointment::getDateTime).reversed())
                .map(this::toAppointmentDto).toList();
    }

    @Transactional
    public AdminAppointmentDto cancelAppointment(Long id) {
        Appointment a = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Приём не найден"));
        if (a.getStatus() == AppointmentStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Завершённый приём нельзя отменить");
        }
        a.setStatus(AppointmentStatus.CANCELLED);
        return toAppointmentDto(appointmentRepository.save(a));
    }

    public AdminStatsDto stats() {
        List<User> users = userRepository.findAll();
        List<Appointment> appointments = appointmentRepository.findAll();
        List<Review> reviews = reviewRepository.findAll();

        LocalDate today = LocalDate.now();
        long todayCount = appointments.stream()
                .filter(a -> a.getDateTime().toLocalDate().equals(today)).count();

        long pending = appointments.stream().filter(a -> a.getStatus() == AppointmentStatus.PENDING).count();
        long completed = appointments.stream().filter(a -> a.getStatus() == AppointmentStatus.COMPLETED).count();
        long cancelled = appointments.stream().filter(a -> a.getStatus() == AppointmentStatus.CANCELLED).count();

        double avg = reviews.stream().filter(Review::isPublished)
                .mapToInt(Review::getRating).average().orElse(0.0);

        List<AdminStatsDto.TopDoctorDto> top = doctorRepository.findAll().stream()
                .map(d -> {
                    List<Review> published = reviewRepository
                            .findByDoctorIdAndIsPublishedTrueOrderByCreatedAtDesc(d.getId());
                    double a = published.stream().mapToInt(Review::getRating).average().orElse(0.0);
                    return new AdminStatsDto.TopDoctorDto(
                            d.getId(),
                            (d.getLastName() + " " + d.getFirstName()).trim(),
                            a,
                            published.size()
                    );
                })
                .filter(t -> t.reviewsCount() > 0)
                .sorted(Comparator.comparingDouble(AdminStatsDto.TopDoctorDto::averageRating).reversed())
                .limit(5)
                .toList();

        long totalDoctors = users.stream().filter(u -> u.getRole() == Role.DOCTOR).count();
        long totalPatients = users.stream().filter(u -> u.getRole() == Role.PATIENT).count();

        return new AdminStatsDto(
                users.size(), totalDoctors, totalPatients,
                appointments.size(), todayCount, pending, completed, cancelled,
                reviews.size(), avg, top
        );
    }

    private AdminUserDto toUserDto(User u) {
        return new AdminUserDto(
                u.getId(), u.getEmail(), u.getFirstName(), u.getLastName(),
                u.getPhone(), u.getRole().name(), u.isActive(),
                u.isMustChangePassword(), u.getCreatedAt()
        );
    }

    private AdminAppointmentDto toAppointmentDto(Appointment a) {
        User p = a.getUser();
        Doctor d = a.getDoctor();
        return new AdminAppointmentDto(
                a.getId(),
                (p.getLastName() + " " + p.getFirstName()).trim(),
                p.getEmail(),
                (d.getLastName() + " " + d.getFirstName()).trim(),
                a.getDateTime(),
                a.getStatus().name(),
                a.getCreatedAt()
        );
    }
}