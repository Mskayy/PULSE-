package com.pulse.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record RegisterRequest(
            @NotBlank(message = "Full name is required") @Size(max = 120) String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Invalid email format") String email,
            @NotBlank(message = "Password is required") @Size(min = 8, max = 100, message = "Password must be at least 8 characters") String password,
            @Size(max = 30) String phone
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required") @Email String email,
            @NotBlank(message = "Password is required") String password
    ) {}

    public record ForgotPasswordRequest(
            @NotBlank(message = "Email is required") @Email String email
    ) {}

    public record ResetPasswordRequest(
            @NotBlank(message = "Token is required") String token,
            @NotBlank(message = "New password is required") @Size(min = 8, max = 100) String newPassword
    ) {}

    public record UserSummary(
            Long id,
            String fullName,
            String email,
            String phone,
            String role
    ) {}

    public record AuthResponse(
            String token,
            UserSummary user
    ) {}
}

