package com.travelproject.auth.repository;

import com.travelproject.auth.dto.RegisterRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbc;

    public UserRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public UUID createUser(RegisterRequest req, String passwordHash) {
        UUID userId = UUID.randomUUID();
        OffsetDateTime now = OffsetDateTime.now();

        jdbc.update(
                """
                INSERT INTO users (id, login, password_hash, email, phone, is_active, email_verified, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, true, false, ?, ?)
                """,
                userId, req.login(), passwordHash, req.email(), req.phone(), now, now
        );

        jdbc.update(
                """
                INSERT INTO user_profile (id, user_id, first_name, last_name, language_id, timezone, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                UUID.randomUUID(), userId, req.firstName(), req.lastName(), req.languageId(), req.timezone(), now, now
        );

        jdbc.update(
                """
                INSERT INTO user_settings (id, user_id, currency_id, language_id, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                UUID.randomUUID(), userId, req.currencyId(), req.languageId(), now, now
        );

        return userId;
    }

    /** Возвращает [id, password_hash] или пусто, если пользователя нет.
     *  Идентификатор с формы «Login or email» матчится и по login, и по email —
     *  так вход работает обоими способами, как обещает подпись поля. */
    public Optional<Object[]> findForLogin(String loginOrEmail) {
        var rows = jdbc.query(
                "SELECT id, password_hash FROM users WHERE (login = ? OR email = ?) AND is_active = true",
                (rs, i) -> new Object[]{UUID.fromString(rs.getString("id")), rs.getString("password_hash")},
                loginOrEmail, loginOrEmail
        );
        return rows.stream().findFirst();
    }

    public void updateLastLogin(UUID userId) {
        jdbc.update("UPDATE users SET last_login = ? WHERE id = ?", OffsetDateTime.now(), userId);
    }

    public record SettingsRow(String distanceUnit, boolean emailNotifications, boolean pushNotifications) {}

    public Optional<SettingsRow> findSettings(UUID userId) {
        var rows = jdbc.query(
                "SELECT distance_unit, email_notifications, push_notifications FROM user_settings WHERE user_id = ?",
                (rs, i) -> new SettingsRow(
                        rs.getString("distance_unit"),
                        rs.getBoolean("email_notifications"),
                        rs.getBoolean("push_notifications")
                ),
                userId
        );
        return rows.stream().findFirst();
    }

    /** Updates the editable preference fields. Returns false if the user has no
     *  settings row (shouldn't happen — one is created at registration). */
    public boolean updateSettings(UUID userId, String distanceUnit, boolean emailNotifications, boolean pushNotifications) {
        int updated = jdbc.update(
                """
                UPDATE user_settings
                SET distance_unit = ?, email_notifications = ?, push_notifications = ?, updated_at = ?
                WHERE user_id = ?
                """,
                distanceUnit, emailNotifications, pushNotifications, OffsetDateTime.now(), userId
        );
        return updated > 0;
    }

    public record ProfileRow(String login, String email, String firstName, String lastName,
                             OffsetDateTime createdAt, OffsetDateTime lastLogin) {}

    /** The caller's own account details for the profile page. */
    public Optional<ProfileRow> findProfile(UUID userId) {
        var rows = jdbc.query(
                """
                SELECT u.login, u.email, p.first_name, p.last_name, u.created_at, u.last_login
                FROM users u
                LEFT JOIN user_profile p ON p.user_id = u.id
                WHERE u.id = ?
                """,
                (rs, i) -> new ProfileRow(
                        rs.getString("login"),
                        rs.getString("email"),
                        rs.getString("first_name"),
                        rs.getString("last_name"),
                        rs.getObject("created_at", OffsetDateTime.class),
                        rs.getObject("last_login", OffsetDateTime.class)
                ),
                userId
        );
        return rows.stream().findFirst();
    }
}