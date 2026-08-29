package com.travelproject.auth.dto;

import java.util.UUID;

/** All fields required — the profile form sends the full current state. */
public record UpdateSettingsRequest(UUID userId, String distanceUnit,
                                    Boolean emailNotifications, Boolean pushNotifications) {}
