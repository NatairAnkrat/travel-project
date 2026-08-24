package com.travelproject.auth.controller;

import com.travelproject.auth.dto.ReferenceView;
import com.travelproject.auth.repository.ReferenceRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class ReferenceController {

    private final ReferenceRepository referenceRepository;

    public ReferenceController(ReferenceRepository referenceRepository) {
        this.referenceRepository = referenceRepository;
    }

    @GetMapping("/languages")
    public ResponseEntity<List<ReferenceView>> languages() {
        var list = referenceRepository.listLanguages().stream()
                .map(r -> new ReferenceView(r.id(), r.code(), r.name()))
                .toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/currencies")
    public ResponseEntity<List<ReferenceView>> currencies() {
        var list = referenceRepository.listCurrencies().stream()
                .map(r -> new ReferenceView(r.id(), r.code(), r.name()))
                .toList();
        return ResponseEntity.ok(list);
    }
}