package com.authservice.auth.repository;

import com.authservice.auth.model.PasswordResetToken;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface PasswordResetTokenRepository extends MongoRepository<PasswordResetToken, String> {
    PasswordResetToken findByToken(String token);

    PasswordResetToken findFirstByUsernameOrderByCreatedAtDesc(String username);

    void deleteByUsername(String username);
}
