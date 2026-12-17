package com.task.med.service;

import com.task.med.dto.CreateAppointmentRequest;
import com.task.med.entity.Appointment;
import com.task.med.entity.AppointmentStatus;
import com.task.med.entity.Doctor;
import com.task.med.entity.User;
import com.task.med.repository.AppointmentRepository;
import com.task.med.repository.DoctorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              DoctorRepository doctorRepository) {
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
    }

    public Appointment create(CreateAppointmentRequest req) {
        User current = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Doctor doctor = doctorRepository.findById(req.getDoctorId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Врач не найден"));

        if (appointmentRepository.existsByDoctorIdAndDateTime(doctor.getId(), req.getDateTime())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Слот уже занят");
        }

        Appointment appt = new Appointment(doctor, current, req.getDateTime());
        appt.setStatus(AppointmentStatus.PENDING);
        return appointmentRepository.save(appt);
    }

    public List<Appointment> myAppointments() {
        User current = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return appointmentRepository.findByUserIdOrderByDateTimeAsc(current.getId());
    }
}