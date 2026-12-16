package com.task.med.config;

import com.task.med.doctor.Doctor;
import com.task.med.doctor.DoctorRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedDoctors(DoctorRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                repo.save(new Doctor("Иван", "Петров", "Терапевт"));
                repo.save(new Doctor("Анна", "Сидорова", "Кардиолог"));
                repo.save(new Doctor("Пётр", "Иванов", "Невролог"));
            }
        };
    }
}