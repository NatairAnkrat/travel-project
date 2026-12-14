package com.travelproject.travel.config;

import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;
import java.time.Duration;

@Configuration
public class RestClientConfig {
    @Bean
    public RestTemplate restTemplate(RestTemplateBuilder builder) {
        return builder
                .setConnectTimeout(Duration.ofSeconds(5))
                // Flight/hotel searches proxy to search-service, which makes several
                // slow external SerpApi calls (dates × groups) — 15s was too short and
                // surfaced as a 500 (Read timed out). Allow up to 2 minutes.
                .setReadTimeout(Duration.ofSeconds(120))
                .build();
    }
}