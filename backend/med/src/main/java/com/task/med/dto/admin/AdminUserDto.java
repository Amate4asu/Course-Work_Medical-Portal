package com.task.med.dto.admin;

import java.time.LocalDateTime;

public record AdminUserDto(
        Long id,
        String email,
        String firstName,
        String lastName,
        String phone,
        String role,
        boolean active,
        boolean mustChangePassword,
        LocalDateTime createdAt
) {}