package com.task.med.service.appointment;

import com.task.med.dto.appointment.SlotDto;
import com.task.med.entity.appointment.Appointment;
import com.task.med.entity.appointment.AppointmentStatus;
import com.task.med.entity.doctor.Doctor;
import com.task.med.entity.schedule.Schedule;
import com.task.med.repository.appointment.AppointmentRepository;
import com.task.med.repository.doctor.DoctorRepository;
import com.task.med.repository.schedule.ScheduleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class SlotService {

    private final ScheduleRepository scheduleRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;

    public SlotService(ScheduleRepository scheduleRepository,
                       AppointmentRepository appointmentRepository,
                       DoctorRepository doctorRepository) {
        this.scheduleRepository = scheduleRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
    }

    public List<SlotDto> slotsForDate(Long doctorId, LocalDate date) {
        if (date == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Не указана дата");
        }
        if (date.isBefore(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Дата в прошлом");
        }

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Врач не найден"));

        DayOfWeek weekday = date.getDayOfWeek();
        List<Schedule> daySchedules =
                scheduleRepository.findByDoctorIdAndWeekdayOrderByStartTimeAsc(doctor.getId(), weekday);

        List<SlotDto> result = new ArrayList<>();
        if (daySchedules.isEmpty()) return result;

        LocalDateTime dayStart = date.atStartOfDay();
        LocalDateTime dayEnd = date.plusDays(1).atStartOfDay();

        List<Appointment> busy = appointmentRepository
                .findByDoctorIdAndDateTimeBetween(doctor.getId(), dayStart, dayEnd)
                .stream()
                .filter(a -> a.getStatus() != AppointmentStatus.CANCELLED)
                .toList();

        Set<LocalDateTime> busyTimes = busy.stream()
                .map(Appointment::getDateTime)
                .collect(Collectors.toSet());

        LocalDateTime now = LocalDateTime.now();

        for (Schedule s : daySchedules) {
            LocalTime t = s.getStartTime();
            while (!t.plusMinutes(s.getSlotDuration()).isAfter(s.getEndTime())) {
                LocalDateTime slotDateTime = LocalDateTime.of(date, t);
                boolean available = !busyTimes.contains(slotDateTime)
                        && slotDateTime.isAfter(now);
                result.add(new SlotDto(slotDateTime, available));
                t = t.plusMinutes(s.getSlotDuration());
            }
        }
        return result;
    }
}