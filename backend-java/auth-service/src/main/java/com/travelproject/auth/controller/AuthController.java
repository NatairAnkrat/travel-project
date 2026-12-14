package com.travelproject.auth.controller;

import com.travelproject.auth.dto.*;
import com.travelproject.auth.repository.AuditLogRepository;
import com.travelproject.auth.repository.SessionRepository;
import com.travelproject.auth.repository.UserRepository;
import com.travelproject.auth.service.JwtService;
import com.travelproject.auth.service.PasswordService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final SessionRepository sessionRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordService passwordService;
    private final JwtService jwtService;

    public AuthController(UserRepository userRepository, SessionRepository sessionRepository,
                           AuditLogRepository auditLogRepository, PasswordService passwordService,
                           JwtService jwtService) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordService = passwordService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, UUID>> register(@RequestBody RegisterRequest req, HttpServletRequest http) {
        String hash = passwordService.hash(req.password());
        UUID userId = userRepository.createUser(req, hash);

        auditLogRepository.log(userId, "users", userId, "CREATE",
                "{\"login\":\"" + req.login() + "\",\"email\":\"" + req.email() + "\"}",
                http.getRemoteAddr());

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("user_id", userId));
    }

    @GetMapping("/me")
    public ResponseEntity<MeResponse> me(@RequestParam("user_id") UUID userId) {
        return userRepository.findProfile(userId)
                .map(p -> ResponseEntity.ok(new MeResponse(
                        p.login(), p.email(), p.firstName(), p.lastName(),
                        p.createdAt() != null ? p.createdAt().toString() : null,
                        p.lastLogin() != null ? p.lastLogin().toString() : null)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @GetMapping("/settings")
    public ResponseEntity<SettingsResponse> getSettings(@RequestParam("user_id") UUID userId) {
        return userRepository.findSettings(userId)
                .map(s -> ResponseEntity.ok(new SettingsResponse(
                        s.distanceUnit(), s.emailNotifications(), s.pushNotifications())))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @PatchMapping("/settings")
    public ResponseEntity<?> updateSettings(@RequestBody UpdateSettingsRequest req) {
        if (req.userId() == null || req.distanceUnit() == null
                || req.emailNotifications() == null || req.pushNotifications() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "all fields are required"));
        }
        boolean ok = userRepository.updateSettings(
                req.userId(), req.distanceUnit(), req.emailNotifications(), req.pushNotifications());
        if (!ok) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "no settings for user"));
        }
        return ResponseEntity.ok(new SettingsResponse(
                req.distanceUnit(), req.emailNotifications(), req.pushNotifications()));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest req, HttpServletRequest http) {
        Optional<Object[]> found = userRepository.findForLogin(req.login());
        if (found.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        UUID userId = (UUID) found.get()[0];
        String storedHash = (String) found.get()[1];

        if (!passwordService.matches(req.password(), storedHash)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String accessToken = jwtService.generateAccessToken(userId);
        long ttl = jwtService.accessTtlSeconds();
        UUID sessionId = sessionRepository.createSession(userId, accessToken, req.device(), http.getRemoteAddr(), ttl);
        String refreshToken = sessionRepository.createRefreshToken(userId, sessionId, 30);

        userRepository.updateLastLogin(userId);
        auditLogRepository.log(userId, "users", userId, "LOGIN", null, http.getRemoteAddr());

        return ResponseEntity.ok(new AuthResponse(userId, accessToken, refreshToken, ttl));
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(@RequestBody RefreshRequest req, HttpServletRequest http) {
        var found = sessionRepository.findRefreshToken(req.refreshToken());
        if (found.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        var token = found.get();

        if (token.revoked() || token.expiresAt().isBefore(java.time.OffsetDateTime.now())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        // Ротация: старый refresh-токен сразу гасим, выдаём новый — так украденный
        // токен нельзя переиспользовать повторно после легитимного refresh
        sessionRepository.revokeRefreshToken(token.id());

        String newAccessToken = jwtService.generateAccessToken(token.userId());
        long ttl = jwtService.accessTtlSeconds();
        sessionRepository.updateSessionToken(token.sessionId(), newAccessToken, ttl);
        String newRefreshToken = sessionRepository.createRefreshToken(token.userId(), token.sessionId(), 30);

        auditLogRepository.log(token.userId(), "users", token.userId(), "REFRESH", null, http.getRemoteAddr());

        return ResponseEntity.ok(new AuthResponse(token.userId(), newAccessToken, newRefreshToken, ttl));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@RequestBody LogoutRequest req, HttpServletRequest http) {
        var found = sessionRepository.findRefreshToken(req.refreshToken());
        if (found.isEmpty()) {
            // Логаут несуществующим/уже отозванным токеном — не ошибка с точки зрения клиента,
            // конечное состояние (токен недействителен) и так достигнуто
            return ResponseEntity.noContent().build();
        }
        var token = found.get();
        sessionRepository.revokeRefreshToken(token.id());
        auditLogRepository.log(token.userId(), "users", token.userId(), "LOGOUT", null, http.getRemoteAddr());

        return ResponseEntity.noContent().build();
    }
}