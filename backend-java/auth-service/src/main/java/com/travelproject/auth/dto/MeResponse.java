package com.travelproject.auth.dto;

/** The caller's own account details, for the profile page. Dates are ISO-8601
 *  strings so the frontend can format them however it likes. */
public record MeResponse(String login, String email, String firstName, String lastName,
                         String createdAt, String lastLogin) {}
