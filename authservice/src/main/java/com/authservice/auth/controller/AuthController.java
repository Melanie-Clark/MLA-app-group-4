package com.authservice.auth.controller;

import com.authservice.auth.model.PasswordResetToken;
import com.authservice.auth.model.User;
import com.authservice.auth.repository.PasswordResetTokenRepository;
import com.authservice.auth.repository.UserRepository;
import com.authservice.auth.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/auth")
public class AuthController {

    private static final Duration RESET_TOKEN_VALIDITY = Duration.ofMinutes(30);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        if (userRepository.existsByUsername(user.getUsername())) {
            return ResponseEntity.badRequest().body("User already exists - please log in");
        }

        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email is required");
        }

        user.setEmail(normaliseEmail(user.getEmail()));
        if (userRepository.existsByEmail(user.getEmail())) {
            return ResponseEntity.badRequest().body("An account with this email already exists - please log in");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        userRepository.save(user);
        return ResponseEntity.ok("User registered successfully!");
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody User user) {
        User existingUser = userRepository.findByUsername(user.getUsername());

        if (existingUser != null && passwordEncoder.matches(user.getPassword(), existingUser.getPassword())) {
            return ResponseEntity.ok("User authenticated");
        } else {
            return ResponseEntity.status(401).body("Invalid credentials");
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody User user) {
        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email is required");
        }

        User existingUser = userRepository.findByEmail(normaliseEmail(user.getEmail()));

        // Same response whether or not the email is registered, so the endpoint can't be used to look up accounts
        if (existingUser != null) {
            passwordResetTokenRepository.deleteByUsername(existingUser.getUsername());

            String token = UUID.randomUUID().toString();
            passwordResetTokenRepository.save(new PasswordResetToken(
                    token, existingUser.getUsername(), Instant.now().plus(RESET_TOKEN_VALIDITY)));

            emailService.sendPasswordResetEmail(existingUser.getEmail(), existingUser.getUsername(), token);
        }

        return ResponseEntity.ok("If an account with that email exists, a password reset link has been sent");
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String password = request.get("password");

        if (password == null || password.isEmpty()) {
            return ResponseEntity.badRequest().body("Password is required");
        }

        PasswordResetToken resetToken = token == null ? null : passwordResetTokenRepository.findByToken(token);
        if (resetToken == null || resetToken.isExpired()) {
            return ResponseEntity.badRequest().body("This reset link is invalid or has expired - please request a new one");
        }

        User existingUser = userRepository.findByUsername(resetToken.getUsername());
        if (existingUser == null) {
            return ResponseEntity.badRequest().body("This reset link is invalid or has expired - please request a new one");
        }

        existingUser.setPassword(passwordEncoder.encode(password));
        userRepository.save(existingUser);
        passwordResetTokenRepository.delete(resetToken);

        return ResponseEntity.ok("Password reset successfully!");
    }

    private String normaliseEmail(String email) {
        return email.trim().toLowerCase();
    }
}
