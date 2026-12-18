package com.task.med.service.email;

public interface EmailService {
    void send(String to, String subject, String body);
}