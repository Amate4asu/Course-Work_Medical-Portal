package com.task.med.config;

import com.task.med.entity.Doctor;
import com.task.med.entity.Role;
import com.task.med.entity.User;
import com.task.med.repository.DoctorRepository;
import com.task.med.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seed(UserRepository userRepository,
                           DoctorRepository doctorRepository,
                           PasswordEncoder passwordEncoder) {
        return args -> {
            if (!userRepository.existsByEmail("admin@medportal.local")) {
                userRepository.save(new User(
                        "admin@medportal.local",
                        passwordEncoder.encode("admin12345"),
                        "Администратор",
                        "Системный",
                        null,
                        null,
                        Role.ADMIN,
                        false
                ));
            }
            if (doctorRepository.count() == 0) {
                User docUser = userRepository.save(new User(
                        "doctor@medportal.local",
                        passwordEncoder.encode("doctor12345"),
                        "Иван",
                        "Петров",
                        "Иванович",
                        "+7-900-000-00-01",
                        Role.DOCTOR,
                        false
                ));
                doctorRepository.save(new Doctor(
                        "Иван", "Петров", "Иванович",
                        "Терапевт", "+7-900-000-00-01", "101", docUser
                ));
            }
        };
    }
}