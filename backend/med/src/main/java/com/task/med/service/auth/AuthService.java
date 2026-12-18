package com.task.med.service.auth;

import com.task.med.dto.auth.AuthResponse;
import com.task.med.dto.auth.ChangePasswordRequest;
import com.task.med.dto.admin.CreateAdminRequest;
import com.task.med.dto.doctor.CreateDoctorRequest;
import com.task.med.dto.auth.LoginRequest;
import com.task.med.dto.auth.RegisterRequest;
import com.task.med.entity.doctor.Doctor;
import com.task.med.entity.user.Role;
import com.task.med.entity.user.User;
import com.task.med.repository.doctor.DoctorRepository;
import com.task.med.repository.user.UserRepository;
import com.task.med.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       DoctorRepository doctorRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse registerPatient(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email уже занят");
        }
        User user = new User(
                req.getEmail(),
                passwordEncoder.encode(req.getPassword()),
                req.getFirstName(),
                req.getLastName(),
                req.getMiddleName(),
                req.getPhone(),
                Role.PATIENT,
                false
        );
        userRepository.save(user);
        return toResponse(user);
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Неверный email или пароль"));
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Аккаунт заблокирован");
        }
        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Неверный email или пароль");
        }
        return toResponse(user);
    }

    @Transactional
    public AuthResponse changePassword(ChangePasswordRequest req) {
        User current = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!passwordEncoder.matches(req.getCurrentPassword(), current.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Неверный текущий пароль");
        }
        current.setPassword(passwordEncoder.encode(req.getNewPassword()));
        current.setMustChangePassword(false);
        userRepository.save(current);
        return toResponse(current);
    }

    @Transactional
    public AuthResponse createAdmin(CreateAdminRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email уже занят");
        }
        User admin = new User(
                req.getEmail(),
                passwordEncoder.encode(req.getPassword()),
                "Администратор",
                "Системный",
                null,
                null,
                Role.ADMIN,
                true
        );
        userRepository.save(admin);
        return toResponse(admin);
    }

    @Transactional
    public Doctor createDoctor(CreateDoctorRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email уже занят");
        }
        User user = new User(
                req.getEmail(),
                passwordEncoder.encode(req.getPassword()),
                req.getFirstName(),
                req.getLastName(),
                req.getMiddleName(),
                req.getPhone(),
                Role.DOCTOR,
                true
        );
        userRepository.save(user);

        Doctor doctor = new Doctor(
                req.getFirstName(),
                req.getLastName(),
                req.getMiddleName(),
                req.getSpecialization(),
                req.getPhone(),
                req.getCabinet(),
                user
        );
        return doctorRepository.save(doctor);
    }

    private AuthResponse toResponse(User user) {
        String token = jwtService.generateToken(user);
        return new AuthResponse(
                token,
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getRole().name(),
                user.isMustChangePassword()
        );
    }
}