package com.authservice.auth.controller;

import com.authservice.auth.model.User;
import com.authservice.auth.repository.UserRepository;
import com.authservice.auth.security.JwtService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Map;
import static org.mockito.Mockito.verify;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthController authController;

    @Test
    @DisplayName("login returns 401 when password is incorrect")
    void loginFailsWithWrongPassword() {
        // Arrange
        User storedUser = new User();
        storedUser.setUsername("testuser");
        storedUser.setPassword("hashed-password");

        User loginAttempt = new User();
        loginAttempt.setUsername("testuser");
        loginAttempt.setPassword("wrongPassword123");

        when(userRepository.findByUsername("testuser")).thenReturn(storedUser);
        when(passwordEncoder.matches("wrongPassword123", "hashed-password")).thenReturn(false);

        // Act
        ResponseEntity<?> response = authController.authenticateUser(loginAttempt);

        // Assert
        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertEquals("Invalid credentials", response.getBody());
    }

    @Test
    @DisplayName("login returns 200 when credentials are correct")
    void loginSucceedsWithCorrectCredentials(){
        //Arrange
        User storedUser = new User();
        storedUser.setUsername("testuser");
        storedUser.setPassword("hashed-password");

        User loginAttempt = new User();
        loginAttempt.setUsername("testuser");
        loginAttempt.setPassword("correct-password");

        when(userRepository.findByUsername("testuser")).thenReturn(storedUser);
        when(passwordEncoder.matches("correct-password", "hashed-password")).thenReturn(true);
        when(jwtService.generateToken("testuser")).thenReturn("signed-token");
        when(jwtService.getValiditySeconds()).thenReturn(3600L);

        // Act
        ResponseEntity<?> response = authController.authenticateUser(loginAttempt);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        Map<?, ?> body = (Map<?, ?>) response.getBody();
        assertEquals("User authenticated", body.get("message"));
        assertEquals("testuser", body.get("username"));
        assertEquals("signed-token", body.get("token"));
        assertEquals(3600L, body.get("expiresIn"));
    }

    @Test
    @DisplayName("login returns 401 with an unknown username")
    void loginFailsWithUnknownUsername(){
        // Arrange
        User loginAttempt = new User();
        loginAttempt.setUsername("unknownuser");
        loginAttempt.setPassword("anyPassword12345");

        when(userRepository.findByUsername("unknownuser")).thenReturn(null);

        // Act
        ResponseEntity<?> response = authController.authenticateUser(loginAttempt);

        // Assert
        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
        assertEquals("Invalid credentials", response.getBody());
    }

    @Test
    @DisplayName("signup returns 400 and does not save when username already exists")
    void signupFailsWithExistingUsername(){
        // Arrange
        User signupRequest = new User();

        signupRequest.setUsername("existinguser");
        signupRequest.setEmail("newuser@example.com");
        signupRequest.setPassword("anyPassword12345");

        when(userRepository.existsByUsername("existinguser")).thenReturn(true);

        // Act
        ResponseEntity<?> response = authController.registerUser(signupRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("User already exists - please log in", response.getBody());
    }

    @Test
    @DisplayName("signup with new username encodes password, saves user and returns 200")
    void signupSucceedsWithNewUsername(){
        // Arrange
        User signupRequest = new User();

        signupRequest.setUsername("newuser");
        signupRequest.setEmail("newuser@example.com");
        signupRequest.setPassword("newPassword12345");

        when(userRepository.existsByUsername("newuser")).thenReturn(false);
        when(passwordEncoder.encode("newPassword12345")).thenReturn("hashed-password");

        // Act
        ResponseEntity<?> response = authController.registerUser(signupRequest);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("User registered successfully!", response.getBody());
        assertEquals("hashed-password", signupRequest.getPassword());
        verify(userRepository).save(signupRequest);
    }

    @Test
    @DisplayName("signup returns 400 when username is shorter than 3 characters")
    void signupFailsWithUsernameTooShort() {
        // Arrange
        User signupRequest = new User();
        signupRequest.setUsername("ab");
        signupRequest.setEmail("newuser@example.com");
        signupRequest.setPassword("newPassword12345");

        // Act
        ResponseEntity<?> response = authController.registerUser(signupRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("Username must be between 3 and 30 characters", response.getBody());
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("signup returns 400 when username is longer than 30 characters")
    void signupFailsWithUsernameTooLong() {
        // Arrange
        User signupRequest = new User();
        signupRequest.setUsername("abcdefghijabcdefghijabcdefghijk");
        signupRequest.setEmail("newuser@example.com");
        signupRequest.setPassword("newPassword12345");

        // Act
        ResponseEntity<?> response = authController.registerUser(signupRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("Username must be between 3 and 30 characters", response.getBody());
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("signup returns 400 when username is missing")
    void signupFailsWithUsernameMissing() {
        // Arrange
        User signupRequest = new User();
        signupRequest.setUsername(null);
        signupRequest.setEmail("newuser@example.com");
        signupRequest.setPassword("newPassword12345");

        // Act
        ResponseEntity<?> response = authController.registerUser(signupRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("Username is required", response.getBody());
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("signup returns 200 when username is exactly 3 characters")
    void signupSucceedsWithShortestAllowedUsername() {
        // Arrange
        User signupRequest = new User();
        signupRequest.setUsername("abc");
        signupRequest.setEmail("newuser@example.com");
        signupRequest.setPassword("newPassword12345");

        // Act
        ResponseEntity<?> response = authController.registerUser(signupRequest);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("User registered successfully!", response.getBody());
        verify(userRepository).save(signupRequest);
    }

    @Test
    @DisplayName("signup returns 200 when username is exactly 30 characters")
    void signupSucceedsWithLongestAllowedUsername() {
        // Arrange
        User signupRequest = new User();
        signupRequest.setUsername("abcdefghijabcdefghijabcdefghij");
        signupRequest.setEmail("newuser@example.com");
        signupRequest.setPassword("newPassword12345");

        // Act
        ResponseEntity<?> response = authController.registerUser(signupRequest);

        // Assert
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("User registered successfully!", response.getBody());
        verify(userRepository).save(signupRequest);
    }

    @Test
    @DisplayName("signup returns 400 when password is shorter than 16 characters")
    void signupFailsWithPasswordTooShort() {
        // Arrange
        User signupRequest = new User();
        signupRequest.setUsername("newuser");
        signupRequest.setEmail("newuser@example.com");
        signupRequest.setPassword("abcdefghijabcde"); // 15 characters

        // Act
        ResponseEntity<?> response = authController.registerUser(signupRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("Password must be between 16 and 64 characters", response.getBody());
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("signup returns 400 when password is longer than 64 characters")
    void signupFailsWithPasswordTooLong() {
        // Arrange
        User signupRequest = new User();
        signupRequest.setUsername("newuser");
        signupRequest.setEmail("newuser@example.com");
        signupRequest.setPassword("abcdefghijabcdefghijabcdefghijabcdefghijabcdefghijabcdefghijabcde"); // 65 characters

        // Act
        ResponseEntity<?> response = authController.registerUser(signupRequest);

        // Assert
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("Password must be between 16 and 64 characters", response.getBody());
        verify(userRepository, never()).save(any());
    }
}