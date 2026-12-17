package com.task.med.dto;

import java.time.LocalDateTime;

public record SlotDto(LocalDateTime dateTime, boolean available) {}