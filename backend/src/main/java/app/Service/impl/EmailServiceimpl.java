package app.Service.impl;

import app.Service.EmailService;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceimpl implements EmailService {

    private final JavaMailSender mailSender;

    public EmailServiceimpl(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @Override
    public void sendOtp(String email, String otp) {
        sendMessage(
                email,
                "CitySpace Verification OTP",
                "Your CitySpace verification OTP is: " + otp
                        + "\n\nPlease use this OTP to verify your email or sign in."
        );
    }

    @Override
    public void sendPasswordResetOtp(String email, String otp) {
        sendMessage(
                email,
                "CitySpace Password Reset OTP",
                "Your CitySpace password reset OTP is: " + otp
                        + "\n\nIf you did not request a password reset, ignore this email."
        );
    }

    private void sendMessage(String email, String subject, String text) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject(subject);
        message.setText(text);
        mailSender.send(message);
    }
}