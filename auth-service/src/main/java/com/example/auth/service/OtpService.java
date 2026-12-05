
package com.example.auth.service;

import com.example.auth.entity.AuthOtp;
import com.example.auth.enums.OtpPurpose;
import com.example.auth.repository.AuthOtpRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class OtpService {

    private final AuthOtpRepository otpRepository;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    public void generateAndSendOtp(
            String email,
            OtpPurpose purpose
    ) {

        log.info("Generating OTP for email verification/reset request");

        // Step 1: Find previous unused OTP
        Optional<AuthOtp> previousOtp =
                otpRepository
                        .findTopByEmailAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(
                                email, purpose
                        );

        // Step 2: Invalidate previous OTP
        previousOtp.ifPresent(otp -> {
            otp.setUsedAt(LocalDateTime.now());
            otpRepository.save(otp);
        });

        // Step 3: Generate six-digit OTP
        int otpNumber = 100000 + secureRandom.nextInt(900000);

        String otp = String.valueOf(otpNumber);

        // Step 4: Hash OTP
        String otpHash = passwordEncoder.encode(otp);

        // Step 5: Create OTP entity
        AuthOtp authOtp = new AuthOtp();

        authOtp.setEmail(email);
        authOtp.setOtpHash(otpHash);
        authOtp.setPurpose(purpose);
        authOtp.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        authOtp.setAttempts(0);

        // Step 6: Save OTP in database
        otpRepository.save(authOtp);

        // Step 7: Send OTP through email
        emailService.sendOtpEmail(email, otp, purpose);

        log.info("OTP generated, stored and email sending completed");
    }

    public boolean verifyOtp(
            String email,
            String submittedOtp,
            OtpPurpose purpose
    ) {

        log.info("OTP verification requested");

        // Step 1: Find the latest unused OTP
        AuthOtp authOtp = otpRepository
                .findTopByEmailAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(
                        email, purpose
                )
                .orElse(null);

        if (authOtp == null) {
            log.warn("No active OTP found");
            return false;
        }

        // Step 2: Check whether OTP is already verified
        if (authOtp.getVerifiedAt() != null) {
            log.warn("OTP has already been verified");
            return false;
        }

        // Step 3: Check OTP expiration
        if (LocalDateTime.now().isAfter(authOtp.getExpiresAt())) {

            authOtp.setUsedAt(LocalDateTime.now());
            otpRepository.save(authOtp);

            log.warn("OTP verification failed due to expiration");
            return false;
        }

        // Step 4: Check maximum attempts
        if (authOtp.getAttempts() >= 5) {

            authOtp.setUsedAt(LocalDateTime.now());
            otpRepository.save(authOtp);

            log.warn("Maximum OTP attempts exceeded");
            return false;
        }

        // Step 5: Match submitted OTP with stored hash
        boolean isValid = passwordEncoder.matches(
                submittedOtp,
                authOtp.getOtpHash()
        );

        if (!isValid) {

            authOtp.setAttempts(authOtp.getAttempts() + 1);

            if (authOtp.getAttempts() >= 5) {
                authOtp.setUsedAt(LocalDateTime.now());
                log.warn("OTP invalidated after maximum attempts");
            } else {
                log.warn("Incorrect OTP submitted");
            }

            otpRepository.save(authOtp);

            return false;
        }

        // Step 6: Mark OTP as verified
        authOtp.setVerifiedAt(LocalDateTime.now());

        otpRepository.save(authOtp);

        log.info("OTP verified successfully");

        return true;
    }
    public void markOtpAsUsed(String email, OtpPurpose purpose) {
        otpRepository
                .findTopByEmailAndPurposeAndUsedAtIsNullOrderByCreatedAtDesc(email, purpose)
                .ifPresent(otp -> {
                    otp.setUsedAt(LocalDateTime.now());
                    otpRepository.save(otp);
                });
    }

}
