package com.task.med.service.schedule;

import com.task.med.dto.schedule.ScheduleSlotDto;
import com.task.med.dto.schedule.ScheduleSlotInput;
import com.task.med.dto.schedule.SaveScheduleRequest;
import com.task.med.entity.doctor.Doctor;
import com.task.med.entity.schedule.Schedule;
import com.task.med.entity.user.User;
import com.task.med.repository.doctor.DoctorRepository;
import com.task.med.repository.schedule.ScheduleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.DayOfWeek;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;
    private final DoctorRepository doctorRepository;

    public ScheduleService(ScheduleRepository scheduleRepository,
                           DoctorRepository doctorRepository) {
        this.scheduleRepository = scheduleRepository;
        this.doctorRepository = doctorRepository;
    }

    public List<ScheduleSlotDto> getByDoctorId(Long doctorId) {
        return scheduleRepository.findByDoctorIdOrderByWeekdayAscStartTimeAsc(doctorId)
                .stream().map(this::toDto).toList();
    }

    public List<ScheduleSlotDto> getMySchedule() {
        Doctor doctor = currentDoctor();
        return getByDoctorId(doctor.getId());
    }

    @Transactional
    public List<ScheduleSlotDto> replaceMySchedule(SaveScheduleRequest req) {
        Doctor doctor = currentDoctor();
        validate(req.getSlots());

        scheduleRepository.deleteByDoctorId(doctor.getId());
        scheduleRepository.flush();

        List<Schedule> saved = new ArrayList<>();
        for (ScheduleSlotInput in : req.getSlots()) {
            saved.add(scheduleRepository.save(new Schedule(
                    doctor, in.getWeekday(), in.getStartTime(),
                    in.getEndTime(), in.getSlotDuration()
            )));
        }
        return saved.stream().map(this::toDto).toList();
    }

    private void validate(List<ScheduleSlotInput> slots) {
        if (slots == null || slots.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Расписание не может быть пустым");
        }
        for (ScheduleSlotInput s : slots) {
            if (!s.getStartTime().isBefore(s.getEndTime())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Время начала должно быть раньше времени окончания");
            }
            if (s.getSlotDuration() == null || s.getSlotDuration() < 5) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Длительность слота должна быть не менее 5 минут");
            }
            if (s.getSlotDuration() > 240) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Длительность слота слишком большая");
            }
        }
        Map<DayOfWeek, List<ScheduleSlotInput>> byDay = slots.stream()
                .collect(Collectors.groupingBy(ScheduleSlotInput::getWeekday));
        for (Map.Entry<DayOfWeek, List<ScheduleSlotInput>> e : byDay.entrySet()) {
            List<ScheduleSlotInput> list = e.getValue();
            list.sort(Comparator.comparing(ScheduleSlotInput::getStartTime));
            for (int i = 1; i < list.size(); i++) {
                ScheduleSlotInput prev = list.get(i - 1);
                ScheduleSlotInput cur = list.get(i);
                if (cur.getStartTime().isBefore(prev.getEndTime())) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Интервалы в " + e.getKey() + " пересекаются");
                }
            }
        }
    }

    private Doctor currentDoctor() {
        User current = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return doctorRepository.findByUserId(current.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Профиль врача не найден"));
    }

    private ScheduleSlotDto toDto(Schedule s) {
        return new ScheduleSlotDto(
                s.getId(), s.getWeekday(),
                s.getStartTime(), s.getEndTime(), s.getSlotDuration()
        );
    }
}