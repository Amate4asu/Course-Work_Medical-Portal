package com.task.med.service;

import com.task.med.dto.UpdateDoctorRequest;
import com.task.med.entity.Doctor;
import com.task.med.entity.User;
import com.task.med.repository.AppointmentRepository;
import com.task.med.repository.DoctorRepository;
import com.task.med.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;

    public DoctorService(DoctorRepository doctorRepository,
                         UserRepository userRepository,
                         AppointmentRepository appointmentRepository) {
        this.doctorRepository = doctorRepository;
        this.userRepository = userRepository;
        this.appointmentRepository = appointmentRepository;
    }

    public List<Doctor> findAll() {
        return doctorRepository.findAll();
    }

    @Transactional
    public Doctor update(Long id, UpdateDoctorRequest req) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Врач не найден"));

        doctor.setLastName(req.getLastName());
        doctor.setFirstName(req.getFirstName());
        doctor.setMiddleName(req.getMiddleName());
        doctor.setPhone(req.getPhone());
        doctor.setSpecialization(req.getSpecialization());
        doctor.setCabinet(req.getCabinet());

        User user = doctor.getUser();
        if (user != null) {
            user.setLastName(req.getLastName());
            user.setFirstName(req.getFirstName());
            user.setMiddleName(req.getMiddleName());
            user.setPhone(req.getPhone());
            userRepository.save(user);
        }

        return doctorRepository.save(doctor);
    }

    @Transactional
    public void delete(Long id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Врач не найден"));

        if (appointmentRepository.existsByDoctorId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Нельзя удалить врача: есть записи на приём");
        }

        User user = doctor.getUser();
        doctorRepository.delete(doctor);
        if (user != null) {
            userRepository.delete(user);
        }
    }
}