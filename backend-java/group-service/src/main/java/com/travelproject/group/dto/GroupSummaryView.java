package com.travelproject.group.dto;

import java.util.UUID;

public record GroupSummaryView(UUID id, String name, String description, String status, String roleCode) {}
