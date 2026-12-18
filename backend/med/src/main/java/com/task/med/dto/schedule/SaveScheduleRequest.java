package com.task.med.dto.schedule;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class SaveScheduleRequest {
    @NotNull
    @Valid
    private List<ScheduleSlotInput> slots;

    public List<ScheduleSlotInput> getSlots() { return slots; }
    public void setSlots(List<ScheduleSlotInput> slots) { this.slots = slots; }
}