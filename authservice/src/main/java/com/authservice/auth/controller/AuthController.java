package com.authservice.auth.controller;

import com.authservice.auth.model.PasswordResetToken;
import com.authservice.auth.model.User;
import com.authservice.auth.repository.PasswordResetTokenRepository;
import com.authservice.auth.repository.UserRepository;
import com.authservice.auth.security.JwtService;
import com.authservice.auth.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.MailException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    private static final Duration RESET_TOKEN_VALIDITY = Duration.ofMinutes(30);
    private static final Duration RESET_EMAIL_COOLDOWN = Duration.ofMinutes(1);

    // Keep in sync with frontend/src/constants/validations.js
    private static final int PASSWORD_MIN_LENGTH = 16;
    private static final int PASSWORD_MAX_LENGTH = 64;
    private static final int USERNAME_MIN_LENGTH = 3;
    private static final int USERNAME_MAX_LENGTH = 30;

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    @Autowired
    private JwtService jwtService;

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        String usernameError = validateUsername(user.getUsername());
        if (usernameError != null) {
            return ResponseEntity.badRequest().body(usernameError);
        }

        if (userRepository.existsByUsername(user.getUsername())) {
            return ResponseEntity.badRequest().body("User already exists - please log in");
        }

        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email is required");
        }

        user.setEmail(normaliseEmail(user.getEmail()));
        if (!EMAIL_PATTERN.matcher(user.getEmail()).matches()) {
            return ResponseEntity.badRequest().body("Please enter a valid email address");
        }

        if (userRepository.existsByEmail(user.getEmail())) {
            return ResponseEntity.badRequest().body("An account with this email already exists - please log in");
        }

        String passwordError = validatePassword(user.getPassword());
        if (passwordError != null) {
            return ResponseEntity.badRequest().body(passwordError);
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        userRepository.save(user);
        return ResponseEntity.ok("User registered successfully!");
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody User user) {
        User existingUser = userRepository.findByUsername(user.getUsername());

        if (existingUser != null && passwordEncoder.matches(user.getPassword(), existingUser.getPassword())) {
            Map<String, Object> body = new HashMap<>();
            body.put("message", "User authenticated");
            body.put("username", existingUser.getUsername());
            body.put("token", jwtService.generateToken(existingUser.getUsername()));
            body.put("expiresIn", jwtService.getValiditySeconds());
            return ResponseEntity.ok(body);
        } else {
            return ResponseEntity.status(401).body("Invalid credentials");
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody User user,
                                            @RequestHeader(value = "Origin", required = false) String origin) {
        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Email is required");
        }

        User existingUser = userRepository.findByEmail(normaliseEmail(user.getEmail()));

        // Same response whether or not the email is registered, so the endpoint can't be used to look up accounts
        if (existingUser != null && !recentlySentResetEmail(existingUser.getUsername())) {
            passwordResetTokenRepository.deleteByUsername(existingUser.getUsername());

            Instant now = Instant.now();
            String token = UUID.randomUUID().toString();
            passwordResetTokenRepository.save(new PasswordResetToken(
                    token, existingUser.getUsername(), now, now.plus(RESET_TOKEN_VALIDITY)));

            try {
                emailService.sendPasswordResetEmail(existingUser.getEmail(), existingUser.getUsername(), token, origin);
            } catch (MailException e) {
                // Logged rather than returned, otherwise a mail failure would reveal that the email is registered
                logger.error("Failed to send password reset email", e);
            }
        }

        return ResponseEntity.ok("If an account with that email exists, a password reset link has been sent");
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String password = request.get("password");

        String passwordError = validatePassword(password);
        if (passwordError != null) {
            return ResponseEntity.badRequest().body(passwordError);
        }

        PasswordResetToken resetToken = token == null ? null : passwordResetTokenRepository.findByToken(token);
        if (resetToken == null) {
            return ResponseEntity.badRequest().body("This reset link is invalid or has expired - please request a new one");
        }

        if (resetToken.isExpired()) {
            passwordResetTokenRepository.delete(resetToken);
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

    // Stops the endpoint from being used to flood someone's inbox
    private boolean recentlySentResetEmail(String username) {
        PasswordResetToken latestToken = passwordResetTokenRepository.findFirstByUsernameOrderByCreatedAtDesc(username);
        return latestToken != null
                && latestToken.getCreatedAt() != null
                && latestToken.getCreatedAt().isAfter(Instant.now().minus(RESET_EMAIL_COOLDOWN));
    }

    private String validateUsername(String username) {
        if (username == null || username.trim().isEmpty()) {
            return "Username is required";
        }

        if (username.length() < USERNAME_MIN_LENGTH || username.length() > USERNAME_MAX_LENGTH) {
            return "Username must be between " + USERNAME_MIN_LENGTH + " and " + USERNAME_MAX_LENGTH + " characters";
        }

        return null;
    }

    private String validatePassword(String password) {
        if (password == null || password.trim().isEmpty()) {
            return "Password is required";
        }

        if (password.length() < PASSWORD_MIN_LENGTH || password.length() > PASSWORD_MAX_LENGTH) {
            return "Password must be between " + PASSWORD_MIN_LENGTH + " and " + PASSWORD_MAX_LENGTH + " characters";
        }

        return null;
    }

    private String normaliseEmail(String email) {
        return email.trim().toLowerCase();
    }
}
