package com.travelproject.travel.dto;

import java.time.LocalDate;
import java.util.UUID;

public record TravelSummaryView(
        UUID id,
        String title,
        String description,
        UUID destinationCityId,
        LocalDate startDate,
        LocalDate endDate,
        String status,
        UUID currentVersionId,
        // Most recent ai_jobs.id for the current version, or null if
        // generation was never actually kicked off for it. Poll/fetch it via
        // the existing GET /api/v1/travels/generation/{jobId} — no separate
        // "get one travel's itinerary" endpoint needed.
        UUID latestJobId
) {}
