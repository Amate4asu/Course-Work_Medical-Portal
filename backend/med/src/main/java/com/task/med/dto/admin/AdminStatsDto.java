package com.task.med.dto.admin;

import java.util.List;

public record AdminStatsDto(
        long totalUsers,
        long totalDoctors,
        long totalPatients,
        long totalAppointments,
        long appointmentsToday,
        long appointmentsPending,
        long appointmentsCompleted,
        long appointmentsCancelled,
        long totalReviews,
        double averageRating,
        List<TopDoctorDto> topDoctors
) {
    public record TopDoctorDto(Long doctorId, String doctorName, double averageRating, long reviewsCount) {}
}