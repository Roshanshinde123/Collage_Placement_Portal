
package com.example.auth.service;

import com.example.auth.enums.OtpPurpose;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor // Use to generate constructor for all 'final' fields
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendOtpEmail(
            String recipientEmail,
            String otp,
            OtpPurpose purpose
    ) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(recipientEmail);

        if (purpose == OtpPurpose.EMAIL_VERIFICATION) {
            message.setSubject("Student Portal - Email Verification");

            message.setText(
                    "Hello,\n\n" +
                            "Your email verification OTP is: " + otp +
                            "\n\nThis OTP is valid for 5 minutes." +
                            "\n\nPlease do not share this OTP with anyone."
            );

        } else {
            message.setSubject("Student Portal - Password Reset");

            message.setText(
                    "Hello,\n\n" +
                            "Your password reset OTP is: " + otp +
                            "\n\nThis OTP is valid for 5 minutes." +
                            "\n\nPlease do not share this OTP with anyone."
            );
        }

        mailSender.send(message);

        log.info("OTP email sent successfully");
    }
}
