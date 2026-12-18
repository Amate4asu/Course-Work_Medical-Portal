package com.task.med.dto.appointment;

import java.time.LocalDateTime;

public record SlotDto(LocalDateTime dateTime, boolean available) {}