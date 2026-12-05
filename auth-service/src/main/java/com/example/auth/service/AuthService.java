package com.example.auth.service;

import com.example.auth.dto.*;
import com.example.auth.entity.AuthUser;
import com.example.auth.entity.Role;
import com.example.auth.enums.OtpPurpose;
import com.example.auth.repository.AuthUserRepository;
import com.example.auth.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthUserRepository userRepository;
    private final RoleRepository roleRepository;
    private final OtpService otpService;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public String register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email is already registered");
        }

        Role role = roleRepository.findByName("ROLE_STUDENT")
                .orElseThrow(() -> new RuntimeException("Role ROLE_STUDENT not found"));

        AuthUser user = new AuthUser();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user.setEnabled(true);

        userRepository.save(user);
        otpService.generateAndSendOtp(request.getEmail(), OtpPurpose.EMAIL_VERIFICATION);

        return "Registered successfully. Verification OTP sent to email.";
    }

    public String verifySignupOtp(VerifyOtpRequest request) {
        boolean isValid = otpService.verifyOtp(
                request.getEmail(),
                request.getOtp(),
                OtpPurpose.EMAIL_VERIFICATION
        );

        if (!isValid) {
            throw new RuntimeException("Invalid or expired OTP");
        }

        AuthUser user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setEnabled(true);
        userRepository.save(user);
        otpService.markOtpAsUsed(request.getEmail(), OtpPurpose.EMAIL_VERIFICATION);

        return "Email verified successfully. Account is now active.";
    }


    public String login(LoginRequest request) {
        AuthUser user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        if (!Boolean.TRUE.equals(user.getEnabled())) {
            otpService.generateAndSendOtp(user.getEmail(), OtpPurpose.EMAIL_VERIFICATION);
            throw new RuntimeException("Email not verified. Verification OTP sent again.");
        }

        otpService.generateAndSendOtp(user.getEmail(), OtpPurpose.LOGIN);
        return "Password matched. Login OTP sent to email.";
    }

    public String verifyLoginOtp(VerifyOtpRequest request) {
        boolean isValid = otpService.verifyOtp(
                request.getEmail(),
                request.getOtp(),
                OtpPurpose.LOGIN
        );

        if (!isValid) {
            throw new RuntimeException("Invalid or expired login OTP");
        }

        otpService.markOtpAsUsed(request.getEmail(), OtpPurpose.LOGIN);

        // Later, you can return a JWT token here
        return "Login successful";
    }


    public String forgotPassword(ForgotPasswordRequest request) {
        AuthUser user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("No account found with this email"));

        otpService.generateAndSendOtp(user.getEmail(), OtpPurpose.PASSWORD_RESET);
        return "Password reset OTP sent to email.";
    }

    public String resetPassword(ResetPasswordRequest request) {
        boolean isValid = otpService.verifyOtp(
                request.getEmail(),
                request.getOtp(),
                OtpPurpose.PASSWORD_RESET
        );

        if (!isValid) {
            throw new RuntimeException("Invalid or expired reset OTP");
        }

        AuthUser user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        otpService.markOtpAsUsed(request.getEmail(), OtpPurpose.PASSWORD_RESET);

        return "Password reset successfully.";
    }
}