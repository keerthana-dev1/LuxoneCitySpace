package app.Service;

public interface EmailService {

    void sendOtp(String email, String otp);

    void sendPasswordResetOtp(String email, String otp);
}
