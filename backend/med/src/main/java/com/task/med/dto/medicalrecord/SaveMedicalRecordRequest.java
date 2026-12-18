package com.task.med.dto.medicalrecord;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class SaveMedicalRecordRequest {
    @Size(max = 2000)
    private String complaints;

    @Size(max = 2000)
    private String anamnesis;

    @Size(max = 2000)
    private String objectiveStatus;

    @NotBlank
    @Size(max = 500)
    private String diagnosis;

    @Size(max = 2000)
    private String prescription;

    @Size(max = 2000)
    private String recommendations;

    public String getComplaints() { return complaints; }
    public void setComplaints(String complaints) { this.complaints = complaints; }
    public String getAnamnesis() { return anamnesis; }
    public void setAnamnesis(String anamnesis) { this.anamnesis = anamnesis; }
    public String getObjectiveStatus() { return objectiveStatus; }
    public void setObjectiveStatus(String objectiveStatus) { this.objectiveStatus = objectiveStatus; }
    public String getDiagnosis() { return diagnosis; }
    public void setDiagnosis(String diagnosis) { this.diagnosis = diagnosis; }
    public String getPrescription() { return prescription; }
    public void setPrescription(String prescription) { this.prescription = prescription; }
    public String getRecommendations() { return recommendations; }
    public void setRecommendations(String recommendations) { this.recommendations = recommendations; }
}