package com.task.med.dto.schedule;

import java.time.DayOfWeek;
import java.time.LocalTime;

public record ScheduleSlotDto(
        Long id,
        DayOfWeek weekday,
        LocalTime startTime,
        LocalTime endTime,
        Integer slotDuration
) {}