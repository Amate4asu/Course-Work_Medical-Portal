package com.task.med.dto.admin;

import jakarta.validation.constraints.NotNull;

import java.util.Set;

public class AssignServicesRequest {
    @NotNull
    private Set<@NotNull Long> serviceIds;

    public Set<Long> getServiceIds() { return serviceIds; }
    public void setServiceIds(Set<Long> serviceIds) { this.serviceIds = serviceIds; }
}