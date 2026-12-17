package com.task.med.repository;

import com.task.med.entity.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.DayOfWeek;
import java.util.List;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    List<Schedule> findByDoctorIdOrderByWeekdayAscStartTimeAsc(Long doctorId);
    List<Schedule> findByDoctorIdAndWeekdayOrderByStartTimeAsc(Long doctorId, DayOfWeek weekday);
    void deleteByDoctorId(Long doctorId);
}