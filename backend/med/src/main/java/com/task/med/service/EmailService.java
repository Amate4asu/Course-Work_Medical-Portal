package com.task.med.service;

public interface EmailService {
    void send(String to, String subject, String body);
}