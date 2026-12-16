package com.task.med.dto;

public record AuthResponse(
        String token,
        Long userId,
        String email,
        String firstName,
        String lastName,
        String role,
        boolean mustChangePassword
) {}