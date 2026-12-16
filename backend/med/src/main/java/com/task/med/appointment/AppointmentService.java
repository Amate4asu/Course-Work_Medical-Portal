package com.task.med.appointment;

import com.task.med.appointment.dto.CreateAppointmentRequest;
import com.task.med.doctor.Doctor;
import com.task.med.doctor.DoctorRepository;
import com.task.med.user.User;
import com.task.med.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    // private final UserRepository userRepository;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              DoctorRepository doctorRepository,
                              UserRepository userRepository) {
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        // this.userRepository = userRepository;
    }

    public Appointment create(CreateAppointmentRequest req) {
        User current = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Doctor doctor = doctorRepository.findById(req.getDoctorId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Врач не найден"));

        if (appointmentRepository.existsByDoctorIdAndDateTime(doctor.getId(), req.getDateTime())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Слот уже занят");
        }

        Appointment appt = new Appointment(doctor, current, req.getDateTime());
        return appointmentRepository.save(appt);
    }

    public java.util.List<Appointment> myAppointments() {
        User current = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return appointmentRepository.findByUserIdOrderByDateTimeAsc(current.getId());
    }
}