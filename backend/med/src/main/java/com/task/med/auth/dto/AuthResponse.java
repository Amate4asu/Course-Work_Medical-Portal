package com.task.med.auth.dto;

public record AuthResponse(String token, String username, String role) {}