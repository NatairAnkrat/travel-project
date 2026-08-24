package com.travelproject.auth.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public class ReferenceRepository {

    private final JdbcTemplate jdbc;

    public ReferenceRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record ReferenceRow(UUID id, String code, String name) {}

    public List<ReferenceRow> listLanguages() {
        return jdbc.query(
                "SELECT id, code, name FROM languages ORDER BY name",
                (rs, i) -> new ReferenceRow(
                        UUID.fromString(rs.getString("id")), rs.getString("code"), rs.getString("name")
                )
        );
    }

    public List<ReferenceRow> listCurrencies() {
        return jdbc.query(
                "SELECT id, code, name FROM currencies ORDER BY name",
                (rs, i) -> new ReferenceRow(
                        UUID.fromString(rs.getString("id")), rs.getString("code"), rs.getString("name")
                )
        );
    }
}