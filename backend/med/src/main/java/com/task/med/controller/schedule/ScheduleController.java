package com.task.med.controller.schedule;

import com.task.med.dto.schedule.SaveScheduleRequest;
import com.task.med.dto.schedule.ScheduleSlotDto;
import com.task.med.service.schedule.ScheduleService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ScheduleController {

    private final ScheduleService scheduleService;

    public ScheduleController(ScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    @GetMapping("/api/doctors/{id}/schedule")
    public List<ScheduleSlotDto> publicSchedule(@PathVariable Long id) {
        return scheduleService.getByDoctorId(id);
    }

    @GetMapping("/api/doctor/schedule")
    public List<ScheduleSlotDto> mySchedule() {
        return scheduleService.getMySchedule();
    }

    @PutMapping("/api/doctor/schedule")
    public List<ScheduleSlotDto> replaceMySchedule(@Valid @RequestBody SaveScheduleRequest req) {
        return scheduleService.replaceMySchedule(req);
    }
}