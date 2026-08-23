package com.travelproject.travel.repository;

import com.travelproject.travel.dto.CreateTravelRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.sql.Date;
import java.time.OffsetDateTime;
import java.util.UUID;

@Repository
public class TravelRepository {

    private final JdbcTemplate jdbc;

    public TravelRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public boolean isGroupMember(UUID groupId, UUID userId) {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM group_members WHERE group_id = ? AND user_id = ? AND status = 'active'",
                Integer.class, groupId, userId
        );
        return count != null && count > 0;
    }

    public UUID[] createTravelWithFirstVersion(CreateTravelRequest req) {
        UUID travelId = UUID.randomUUID();
        UUID versionId = UUID.randomUUID();
        OffsetDateTime now = OffsetDateTime.now();

        jdbc.update(
                """
                INSERT INTO travels
                    (id, group_id, title, description, destination_city_id, start_date, end_date, status, created_by, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'planned', ?, ?, ?)
                """,
                travelId, req.groupId(), req.title(), req.description(), req.destinationCityId(),
                Date.valueOf(req.startDate()), Date.valueOf(req.endDate()), req.createdBy(), now, now
        );

        jdbc.update(
                """
                INSERT INTO travel_versions
                    (id, travel_id, version_number, description, created_by, is_current, created_at)
                VALUES (?, ?, 1, 'initial version', ?, true, ?)
                """,
                versionId, travelId, req.createdBy(), now
        );

        return new UUID[]{travelId, versionId};
    }
	
    public record CityRow(UUID id, String name, String countryName) {}

    public java.util.List<CityRow> searchCities(String query) {
        return jdbc.query(
                """
                SELECT c.id, c.name, co.name AS country_name
                FROM cities c
                JOIN countries co ON co.id = c.country_id
                WHERE c.name ILIKE ?
                ORDER BY c.name
                LIMIT 10
                """,
                (rs, i) -> new CityRow(
                        UUID.fromString(rs.getString("id")),
                        rs.getString("name"),
                        rs.getString("country_name")
                ),
                "%" + query + "%"
        );
    }
}