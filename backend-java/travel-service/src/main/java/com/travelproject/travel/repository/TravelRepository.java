package com.travelproject.travel.repository;

import com.travelproject.travel.dto.CreateTravelRequest;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.sql.Date;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public class TravelRepository {

    private final JdbcTemplate jdbc;

    public TravelRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /** Returns the group that owns this travel, or null if the travel doesn't exist. */
    public UUID findGroupIdForTravel(UUID travelId) {
        try {
            return jdbc.queryForObject(
                    "SELECT group_id FROM travels WHERE id = ?",
                    (rs, i) -> UUID.fromString(rs.getString("group_id")),
                    travelId
            );
        } catch (EmptyResultDataAccessException e) {
            return null;
        }
    }

    /**
     * Deletes a travel and everything hanging off it. The schema has no ON DELETE
     * CASCADE, so we clear the whole descendant tree bottom-up within one
     * transaction: every child of travel_versions (and their grandchildren) is
     * scoped by the travel's version ids, then the versions and the travel row go.
     */
    @Transactional
    public void deleteTravel(UUID travelId) {
        String vers = "SELECT id FROM travel_versions WHERE travel_id = ?";

        // itinerary tree + votes (itineraries is also referenced by ai_results, so it goes before ai_results)
        jdbc.update("DELETE FROM itinerary_items WHERE day_id IN (SELECT id FROM itinerary_days WHERE itinerary_id IN (SELECT id FROM itineraries WHERE travel_version_id IN (" + vers + ")))", travelId);
        jdbc.update("DELETE FROM itinerary_days WHERE itinerary_id IN (SELECT id FROM itineraries WHERE travel_version_id IN (" + vers + "))", travelId);
        jdbc.update("DELETE FROM votes WHERE itinerary_id IN (SELECT id FROM itineraries WHERE travel_version_id IN (" + vers + "))", travelId);
        jdbc.update("DELETE FROM itineraries WHERE travel_version_id IN (" + vers + ")", travelId);

        // priced catalog entries (price rows reference their parent)
        jdbc.update("DELETE FROM ticket_prices WHERE ticket_id IN (SELECT id FROM tickets WHERE travel_version_id IN (" + vers + "))", travelId);
        jdbc.update("DELETE FROM tickets WHERE travel_version_id IN (" + vers + ")", travelId);
        jdbc.update("DELETE FROM accommodation_prices WHERE accommodation_id IN (SELECT id FROM accommodations WHERE travel_version_id IN (" + vers + "))", travelId);
        jdbc.update("DELETE FROM accommodations WHERE travel_version_id IN (" + vers + ")", travelId);
        jdbc.update("DELETE FROM restaurant_prices WHERE restaurant_id IN (SELECT id FROM restaurants WHERE travel_version_id IN (" + vers + "))", travelId);
        jdbc.update("DELETE FROM restaurants WHERE travel_version_id IN (" + vers + ")", travelId);
        jdbc.update("DELETE FROM transport_prices WHERE transport_option_id IN (SELECT id FROM transport_options WHERE travel_version_id IN (" + vers + "))", travelId);
        jdbc.update("DELETE FROM transport_options WHERE travel_version_id IN (" + vers + ")", travelId);
        jdbc.update("DELETE FROM attractions WHERE travel_version_id IN (" + vers + ")", travelId);
        jdbc.update("DELETE FROM weather_forecast WHERE travel_version_id IN (" + vers + ")", travelId);

        // AI pipeline: results reference jobs; itineraries (already gone) referenced results
        jdbc.update("DELETE FROM ai_results WHERE job_id IN (SELECT id FROM ai_jobs WHERE travel_version_id IN (" + vers + "))", travelId);
        jdbc.update("DELETE FROM ai_jobs WHERE travel_version_id IN (" + vers + ")", travelId);
        jdbc.update("DELETE FROM integration_log WHERE travel_version_id IN (" + vers + ") OR search_request_id IN (SELECT id FROM search_requests WHERE travel_version_id IN (" + vers + "))", travelId, travelId);
        jdbc.update("DELETE FROM search_requests WHERE travel_version_id IN (" + vers + ")", travelId);

        // remaining direct children of travel_versions
        jdbc.update("DELETE FROM travel_events WHERE travel_version_id IN (" + vers + ")", travelId);
        jdbc.update("DELETE FROM user_travel_preferences WHERE travel_version_id IN (" + vers + ")", travelId);
        jdbc.update("DELETE FROM budget WHERE travel_version_id IN (" + vers + ")", travelId);
        jdbc.update("DELETE FROM files WHERE travel_version_id IN (" + vers + ")", travelId);

        jdbc.update("DELETE FROM travel_versions WHERE travel_id = ?", travelId);
        jdbc.update("DELETE FROM travels WHERE id = ?", travelId);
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
	
    public record TravelSummaryRow(
            UUID id, String title, String description, UUID destinationCityId,
            LocalDate startDate, LocalDate endDate, String status,
            UUID currentVersionId, UUID latestJobId
    ) {}

    public List<TravelSummaryRow> listTravelsForGroup(UUID groupId) {
        return jdbc.query(
                """
                SELECT t.id, t.title, t.description, t.destination_city_id, t.start_date, t.end_date, t.status,
                       tv.id AS current_version_id,
                       (SELECT j.id FROM ai_jobs j WHERE j.travel_version_id = tv.id
                        ORDER BY j.started_at DESC LIMIT 1) AS latest_job_id
                FROM travels t
                JOIN travel_versions tv ON tv.travel_id = t.id AND tv.is_current = true
                WHERE t.group_id = ?
                ORDER BY t.created_at DESC
                """,
                (rs, i) -> {
                    String latestJobId = rs.getString("latest_job_id");
                    return new TravelSummaryRow(
                            UUID.fromString(rs.getString("id")),
                            rs.getString("title"),
                            rs.getString("description"),
                            UUID.fromString(rs.getString("destination_city_id")),
                            rs.getDate("start_date").toLocalDate(),
                            rs.getDate("end_date").toLocalDate(),
                            rs.getString("status"),
                            UUID.fromString(rs.getString("current_version_id")),
                            latestJobId != null ? UUID.fromString(latestJobId) : null
                    );
                },
                groupId
        );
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