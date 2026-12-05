
package com.example.auth.repository;

import com.example.auth.entity.AuthOtp;
import com.example.auth.enums.OtpPurpose;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AuthOtpRepository
        extends JpaRepository<AuthOtp, Long> {

    Optional<AuthOtp>
    findTopByEmailAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(
            String email,
            OtpPurpose purpose
    );

}
