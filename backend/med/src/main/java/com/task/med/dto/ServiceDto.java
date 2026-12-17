package com.task.med.dto;

import java.math.BigDecimal;

public record ServiceDto(
        Long id,
        String name,
        String description,
        BigDecimal price,
        Integer durationMin,
        Long categoryId,
        String categoryName
) {}