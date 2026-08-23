package com.travelproject.travel.controller;

import com.travelproject.travel.dto.CityView;
import com.travelproject.travel.repository.TravelRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/cities")
public class CityController {

    private final TravelRepository travelRepository;

    public CityController(TravelRepository travelRepository) {
        this.travelRepository = travelRepository;
    }

    @GetMapping
    public ResponseEntity<List<CityView>> searchCities(@RequestParam String query) {
        var cities = travelRepository.searchCities(query).stream()
                .map(c -> new CityView(c.id(), c.name(), c.countryName()))
                .toList();
        return ResponseEntity.ok(cities);
    }
}