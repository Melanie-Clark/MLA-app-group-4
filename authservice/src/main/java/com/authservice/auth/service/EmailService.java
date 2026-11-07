package com.authservice.auth.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String from;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    public void sendPasswordResetEmail(String to, String username, String token) {
        String resetLink = frontendUrl + "/reset-password?token=" + token;

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(to);
        message.setSubject("Reset your MLA Fitness App password");
        message.setText("Hi " + username + ",\n\n"
                + "We received a request to reset your password. Use the link below to choose a new one:\n\n"
                + resetLink + "\n\n"
                + "This link expires in 30 minutes. If you didn't request a password reset, you can ignore this email.\n\n"
                + "MLA Fitness App");

        mailSender.send(message);
    }
}
