package com.task.med.config;

import com.task.med.entity.doctor.Doctor;
import com.task.med.entity.user.Role;
import com.task.med.entity.user.User;
import com.task.med.entity.catalog.Category;
import com.task.med.entity.catalog.Service;
import com.task.med.repository.doctor.DoctorRepository;
import com.task.med.repository.user.UserRepository;
import com.task.med.repository.catalog.CategoryRepository;
import com.task.med.repository.catalog.ServiceRepository;

import java.math.BigDecimal;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seed(UserRepository userRepository,
                           DoctorRepository doctorRepository,
                           PasswordEncoder passwordEncoder,
                           CategoryRepository categoryRepository,
                           ServiceRepository serviceRepository) {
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
            if (categoryRepository.count() == 0) {
                Category therapy = categoryRepository.save(new Category("Терапия"));
                Category diagnostics = categoryRepository.save(new Category("Диагностика"));
                Category cardio = categoryRepository.save(new Category("Кардиология"));

                serviceRepository.save(new Service("Первичный приём терапевта",
                        "Осмотр, сбор анамнеза, назначения", new BigDecimal("2500.00"), 30, therapy));
                serviceRepository.save(new Service("Повторный приём терапевта",
                        "Контрольный осмотр", new BigDecimal("1800.00"), 20, therapy));
                serviceRepository.save(new Service("Общий анализ крови",
                        "Забор крови, лабораторное исследование", new BigDecimal("700.00"), 15, diagnostics));
                serviceRepository.save(new Service("ЭКГ",
                        "Электрокардиография", new BigDecimal("1200.00"), 20, cardio));
            }
        };
    }
}