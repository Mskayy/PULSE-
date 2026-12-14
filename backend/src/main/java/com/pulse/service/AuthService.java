package com.pulse.service;

import com.pulse.dto.AuthDtos.*;
import com.pulse.entity.PasswordResetToken;
import com.pulse.entity.User;
import com.pulse.exception.ApiException;
import com.pulse.repository.PasswordResetTokenRepository;
import com.pulse.repository.UserRepository;
import com.pulse.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CartService cartService;

    public AuthService(
            UserRepository userRepository,
            PasswordResetTokenRepository tokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            CartService cartService) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.cartService = cartService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req, String guestSessionId) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setPhone(req.phone() != null ? req.phone().trim() : null);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(User.Role.CUSTOMER);
        user.setActive(true);
        user = userRepository.save(user);

        if (guestSessionId != null && !guestSessionId.isBlank()) {
            cartService.mergeGuestCartIntoUser(guestSessionId, user);
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toSummary(user));
    }

    @Transactional
    public AuthResponse login(LoginRequest req, String guestSessionId) {
        String email = req.email().trim().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, req.password()));

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account is deactivated");
        }

        if (guestSessionId != null && !guestSessionId.isBlank()) {
            cartService.mergeGuestCartIntoUser(guestSessionId, user);
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toSummary(user));
    }

    public UserSummary getCurrentUser(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        return toSummary(user);
    }

    @Transactional
    public Map<String, Object> requestPasswordReset(ForgotPasswordRequest req) {
        String email = req.email().trim().toLowerCase();
        var userOpt = userRepository.findByEmailIgnoreCase(email);
        if (userOpt.isEmpty()) {
            // Do not leak whether email exists
            return Map.of(
                    "message", "If an account exists for that email, reset instructions have been prepared.",
                    "devMode", true
            );
        }
        PasswordResetToken prt = new PasswordResetToken();
        prt.setUser(userOpt.get());
        prt.setToken(UUID.randomUUID().toString());
        prt.setExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
        prt.setUsed(false);
        tokenRepository.save(prt);

        return Map.of(
                "message", "Development-ready password reset token generated (email delivery is not configured).",
                "devMode", true,
                "resetToken", prt.getToken()
        );
    }

    @Transactional
    public Map<String, String> resetPassword(ResetPasswordRequest req) {
        PasswordResetToken prt = tokenRepository.findByToken(req.token().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired reset token"));

        if (prt.isUsed() || prt.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired reset token");
        }

        User user = prt.getUser();
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);

        prt.setUsed(true);
        tokenRepository.save(prt);
        return Map.of("message", "Password updated successfully. You may now sign in.");
    }

    public static UserSummary toSummary(User user) {
        return new UserSummary(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name()
        );
    }
}

