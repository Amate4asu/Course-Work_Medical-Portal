package com.task.med.service.doctor;

import com.task.med.entity.doctor.Doctor;
import com.task.med.entity.catalog.Service;
import com.task.med.repository.appointment.AppointmentRepository;
import com.task.med.repository.doctor.DoctorRepository;
import com.task.med.repository.catalog.ServiceRepository;
import com.task.med.repository.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DoctorServiceTest {

    @Mock
    private DoctorRepository doctorRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ServiceRepository serviceRepository;

    @Mock
    private AppointmentRepository appointmentRepository;

    @InjectMocks
    private DoctorService doctorService;

    @Test
    void assignServicesReplacesCurrentServices() {
        Doctor doctor = new Doctor();
        Service service = service(7L);
        Set<Long> serviceIds = Set.of(7L);
        when(doctorRepository.findWithServicesById(3L)).thenReturn(Optional.of(doctor));
        when(serviceRepository.findAllById(serviceIds)).thenReturn(List.of(service));
        when(doctorRepository.save(doctor)).thenReturn(doctor);

        Doctor result = doctorService.assignServices(3L, serviceIds);

        assertEquals(Set.of(service), result.getServices());
        verify(doctorRepository).save(doctor);
    }

    @Test
    void assignServicesRejectsUnknownServiceIds() {
        Doctor doctor = new Doctor();
        Set<Long> serviceIds = Set.of(7L, 9L);
        when(doctorRepository.findWithServicesById(3L)).thenReturn(Optional.of(doctor));
        when(serviceRepository.findAllById(serviceIds)).thenReturn(List.of(service(7L)));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> doctorService.assignServices(3L, serviceIds)
        );

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
        verify(doctorRepository, never()).save(doctor);
    }

    @Test
    void assignServicesRejectsNullIds() {
        Set<Long> serviceIds = new HashSet<>();
        serviceIds.add(null);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> doctorService.assignServices(3L, serviceIds)
        );

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
        verifyNoInteractions(doctorRepository, serviceRepository);
    }

    @Test
    void assignServicesWithEmptySetClearsCurrentServices() {
        Doctor doctor = new Doctor();
        doctor.setServices(new HashSet<>(Set.of(service(2L))));
        when(doctorRepository.findWithServicesById(3L)).thenReturn(Optional.of(doctor));
        when(serviceRepository.findAllById(Set.of())).thenReturn(List.of());
        when(doctorRepository.save(doctor)).thenReturn(doctor);

        Doctor result = doctorService.assignServices(3L, Set.of());

        assertEquals(Set.of(), result.getServices());
        verify(doctorRepository).save(doctor);
    }

    private Service service(Long id) {
        Service service = new Service();
        service.setId(id);
        return service;
    }
}
