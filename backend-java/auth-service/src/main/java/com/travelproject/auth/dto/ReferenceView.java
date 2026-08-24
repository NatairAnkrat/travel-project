package com.travelproject.auth.dto;

import java.util.UUID;

public record ReferenceView(UUID id, String code, String name) {}