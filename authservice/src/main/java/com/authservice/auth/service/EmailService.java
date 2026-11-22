package com.authservice.auth.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String from;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Value("${app.allowed-frontend-urls}")
    private List<String> allowedFrontendUrls;

    public void sendPasswordResetEmail(String to, String username, String token, String origin) {
        String resetLink = resolveFrontendUrl(origin) + "/reset-password?token=" + token;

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

    // Link back to the frontend the request came from, but only if it's one of ours,
    // so a forged Origin header can't point the reset link at someone else's site
    private String resolveFrontendUrl(String origin) {
        return origin != null && allowedFrontendUrls.contains(origin) ? origin : frontendUrl;
    }
}
