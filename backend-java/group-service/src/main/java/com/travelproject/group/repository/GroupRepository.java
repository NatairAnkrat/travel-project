package com.travelproject.group.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

@Repository
public class GroupRepository {

    private final JdbcTemplate jdbc;

    public GroupRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public UUID createGroup(String name, String description) {
        UUID groupId = UUID.randomUUID();
        OffsetDateTime now = OffsetDateTime.now();
        jdbc.update(
                "INSERT INTO travel_groups (id, name, description, status, created_at, updated_at) VALUES (?, ?, ?, 'active', ?, ?)",
                groupId, name, description, now, now
        );
        return groupId;
    }

    public void addMember(UUID groupId, UUID userId, UUID roleId, String status) {
        jdbc.update(
                "INSERT INTO group_members (id, group_id, user_id, role_id, joined_at, status) VALUES (?, ?, ?, ?, ?, ?)",
                UUID.randomUUID(), groupId, userId, roleId, OffsetDateTime.now(), status
        );
    }

    public Optional<UUID> findRoleIdByCode(String code) {
        var rows = jdbc.query(
                "SELECT id FROM group_roles WHERE code = ?",
                (rs, i) -> UUID.fromString(rs.getString("id")),
                code
        );
        return rows.stream().findFirst();
    }

    public boolean isMember(UUID groupId, UUID userId) {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM group_members WHERE group_id = ? AND user_id = ?",
                Integer.class, groupId, userId
        );
        return count != null && count > 0;
    }
	
    public record GroupSummaryRow(UUID id, String name, String description, String status, String roleCode) {}

    public java.util.List<GroupSummaryRow> listGroupsForUser(UUID userId) {
        return jdbc.query(
                """
                SELECT g.id, g.name, g.description, g.status, gr.code AS role_code
                FROM travel_groups g
                JOIN group_members gm ON gm.group_id = g.id
                JOIN group_roles gr ON gr.id = gm.role_id
                WHERE gm.user_id = ? AND gm.status = 'active'
                ORDER BY g.created_at DESC
                """,
                (rs, i) -> new GroupSummaryRow(
                        UUID.fromString(rs.getString("id")),
                        rs.getString("name"),
                        rs.getString("description"),
                        rs.getString("status"),
                        rs.getString("role_code")
                ),
                userId
        );
    }

    public record MemberRow(UUID userId, String login, String roleCode, String status) {}

    public java.util.List<MemberRow> listMembers(UUID groupId) {
        return jdbc.query(
                """
                SELECT u.id AS user_id, u.login, gr.code AS role_code, gm.status
                FROM group_members gm
                JOIN users u ON u.id = gm.user_id
                JOIN group_roles gr ON gr.id = gm.role_id
                WHERE gm.group_id = ?
                ORDER BY gm.joined_at
                """,
                (rs, i) -> new MemberRow(
                        UUID.fromString(rs.getString("user_id")),
                        rs.getString("login"),
                        rs.getString("role_code"),
                        rs.getString("status")
                ),
                groupId
        );
    }

    public Optional<String> findMemberRole(UUID groupId, UUID userId) {
        var rows = jdbc.query(
                """
                SELECT gr.code FROM group_members gm
                JOIN group_roles gr ON gr.id = gm.role_id
                WHERE gm.group_id = ? AND gm.user_id = ?
                """,
                (rs, i) -> rs.getString("code"),
                groupId, userId
        );
        return rows.stream().findFirst();
    }

    public void removeMember(UUID groupId, UUID userId) {
        jdbc.update("DELETE FROM group_members WHERE group_id = ? AND user_id = ?", groupId, userId);
    }
}