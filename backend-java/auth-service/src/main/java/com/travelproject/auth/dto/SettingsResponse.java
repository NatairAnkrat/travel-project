package com.travelproject.auth.dto;

public record SettingsResponse(String distanceUnit, boolean emailNotifications, boolean pushNotifications) {}
