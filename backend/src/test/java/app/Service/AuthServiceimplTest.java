package app.Service;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import app.config.JwtUtil;
import app.entity.Auth;
import app.repository.AuthRepository;
import app.Service.impl.AuthServiceimpl;

@ExtendWith(MockitoExtension.class)
class AuthServiceimplTest {

    @Mock
    private AuthRepository authRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private EmailService emailService;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AuthServiceimpl authService;

    @Test
    void registerRejectsMalformedEmailBeforeSavingOrSendingOtp() {
        Auth auth = new Auth();
        auth.setEmail("user@gmail");
        auth.setPassword("Password1!");

        assertEquals("Please enter a valid email address", authService.register(auth));

        verify(authRepository, never()).register(auth);
        verify(emailService, never()).sendOtp(anyString(), anyString());
    }

    @Test
    void registerRejectsMisspelledGmailDomainBeforeSendingOtp() {
        Auth auth = new Auth();
        auth.setEmail("sugisivam@gmai.com");
        auth.setPassword("Password1!");

        assertEquals(
                "Please check your email domain. Did you mean gmail.com?",
                authService.register(auth)
        );

        verify(authRepository, never()).register(auth);
        verify(emailService, never()).sendOtp(anyString(), anyString());
    }

    @Test
    void resetPasswordUpdatesDatabaseOnlyAfterOtpVerification() {
        String email = "user@example.com";
        String newPassword = "newpass8";
        String encodedPassword = "$2a$encoded";
        Auth auth = new Auth();
        auth.setEmail(email);

        when(authRepository.getByEmail(email)).thenReturn(auth);
        when(passwordEncoder.encode(newPassword)).thenReturn(encodedPassword);
        when(authRepository.updatePassword(email, encodedPassword)).thenReturn(1);

        authService.requestPasswordResetOtp(email);

        ArgumentCaptor<String> otpCaptor = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendPasswordResetOtp(
                eq(email),
                otpCaptor.capture()
        );
        String otp = otpCaptor.getValue();

        assertFalse(authService.resetPassword(email, otp, newPassword));
        assertFalse(authService.verifyPasswordResetOtp(email, "000000"));
        assertTrue(authService.verifyPasswordResetOtp(email, otp));
        assertTrue(authService.resetPassword(email, otp, newPassword));

        verify(passwordEncoder).encode(newPassword);
        verify(authRepository).updatePassword(email, encodedPassword);
    }

    @Test
    void passwordResetOtpIsSixDigits() {
        Auth auth = new Auth();
        auth.setEmail("user@example.com");
        when(authRepository.getByEmail(anyString())).thenReturn(auth);

        authService.requestPasswordResetOtp(auth.getEmail());

        ArgumentCaptor<String> otpCaptor = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendPasswordResetOtp(
                eq(auth.getEmail()),
                otpCaptor.capture()
        );
        assertTrue(otpCaptor.getValue().matches("\\d{6}"));
    }

    @Test
    void loginOtpCannotBeResentWithinThirtySeconds() {
        String email = "user@example.com";
        Auth auth = new Auth();
        auth.setEmail(email);
        auth.setPassword("encoded-password");
        auth.setEmailVerified(true);
        auth.setStatus("APPROVED");

        when(authRepository.getByEmail(email)).thenReturn(auth);
        when(passwordEncoder.matches("password", "encoded-password")).thenReturn(true);
        when(authRepository.updateOtp(eq(email), anyString())).thenReturn(1);

        assertEquals(
                "Login OTP sent to your email.",
                authService.login(email, "password", false)
        );
        assertTrue(authService.login(email, "password", false).startsWith("Please wait "));

        verify(authRepository).updateOtp(eq(email), anyString());
        verify(emailService).sendOtp(eq(email), anyString());
    }
}
