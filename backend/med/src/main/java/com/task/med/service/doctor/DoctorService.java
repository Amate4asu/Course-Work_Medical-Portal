package com.task.med.service.doctor;

import com.task.med.dto.doctor.UpdateDoctorRequest;
import com.task.med.entity.doctor.Doctor;
import com.task.med.entity.catalog.Service;
import com.task.med.entity.user.User;
import com.task.med.repository.appointment.AppointmentRepository;
import com.task.med.repository.doctor.DoctorRepository;
import com.task.med.repository.catalog.ServiceRepository;
import com.task.med.repository.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@org.springframework.stereotype.Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final ServiceRepository serviceRepository;

    public DoctorService(DoctorRepository doctorRepository,
                         UserRepository userRepository,
                         ServiceRepository serviceRepository,
                         AppointmentRepository appointmentRepository) {
        this.doctorRepository = doctorRepository;
        this.userRepository = userRepository;
        this.serviceRepository = serviceRepository;
        this.appointmentRepository = appointmentRepository;
    }

    public List<Doctor> findAll() {
        return doctorRepository.findAll();
    }

    @Transactional
    public Doctor update(Long id, UpdateDoctorRequest req) {
        Doctor doctor = doctorRepository.findWithServicesById(id)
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

    @Transactional
    public Doctor assignServices(Long doctorId, Set<Long> serviceIds) {
        if (serviceIds == null || serviceIds.stream().anyMatch(Objects::isNull)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Некорректный список услуг");
        }

        Doctor doctor = doctorRepository.findWithServicesById(doctorId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Врач не найден"));

        List<Service> foundServices = serviceRepository.findAllById(serviceIds);
        Set<Long> foundServiceIds = foundServices.stream()
                .map(Service::getId)
                .collect(Collectors.toSet());
        if (!foundServiceIds.equals(serviceIds)) {
            Set<Long> missingIds = new HashSet<>(serviceIds);
            missingIds.removeAll(foundServiceIds);
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Услуги не найдены: " + missingIds);
        }

        Set<Service> services = new HashSet<>(foundServices);
        doctor.setServices(services);
        return doctorRepository.save(doctor);
    }
}