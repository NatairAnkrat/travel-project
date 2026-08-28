package com.travelproject.travel.controller;

import com.travelproject.travel.service.ProxyForwarder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

// Proxied verbatim to recommendation-service, same pattern as
// SearchController/EditController — recommendation-service has no k8s
// route of its own.
@RestController
@RequestMapping("/api/v1/itineraries")
public class VoteController {

    private final ProxyForwarder proxy;
    private final String baseUrl;

    public VoteController(ProxyForwarder proxy, @Value("${services.recommendation.url}") String baseUrl) {
        this.proxy = proxy;
        this.baseUrl = baseUrl;
    }

    @PostMapping("/{itineraryId}/votes")
    public ResponseEntity<Object> castVote(@PathVariable String itineraryId, @RequestBody Object body) {
        return proxy.forward(baseUrl, "/api/v1/itineraries/" + itineraryId + "/votes", HttpMethod.POST, body);
    }

    @GetMapping("/{itineraryId}/votes")
    public ResponseEntity<Object> listVotes(@PathVariable String itineraryId) {
        return proxy.forward(baseUrl, "/api/v1/itineraries/" + itineraryId + "/votes", HttpMethod.GET, null);
    }
}
