package com.zenyatlas.controllers;

import com.zenyatlas.models.Destination;
import com.zenyatlas.models.DestinationImage;
import com.zenyatlas.models.DestinationAmenity;
import com.zenyatlas.repositories.DestinationRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/destinations")
public class DestinationController {

    private final DestinationRepository destinationRepository;

    public DestinationController(DestinationRepository destinationRepository) {
        this.destinationRepository = destinationRepository;
    }

    @GetMapping
    public ResponseEntity<?> getAllDestinations(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String price_range,
            @RequestParam(required = false) String country,
            @RequestParam(required = false) String search) {

        List<Destination> destinations;

        if (search != null && !search.isBlank()) {
            destinations = destinationRepository.searchDestinations(search);
        } else {
            destinations = destinationRepository.findWithFilters(
                "all".equals(category) ? null : category,
                "all".equals(price_range) ? null : price_range,
                country
            );
        }

        List<Map<String, Object>> result = destinations.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getDestinationById(@PathVariable String id) {
        return destinationRepository.findById(id)
                .map(d -> ResponseEntity.ok(toDTO(d)))
                .orElse(ResponseEntity.notFound().build());
    }

    // Converte Destination para Map (DTO simples compatível com o frontend)
    private Map<String, Object> toDTO(Destination d) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", d.getId());
        dto.put("name", d.getName());
        dto.put("description", d.getDescription());
        dto.put("city", d.getCity());
        dto.put("country", d.getCountry());
        dto.put("latitude", d.getLatitude());
        dto.put("longitude", d.getLongitude());
        dto.put("category", d.getCategory());
        dto.put("price_range", d.getPriceRange());
        dto.put("rating", d.getRating());
        dto.put("created_at", d.getCreatedAt());

        // Imagens como lista de strings
        List<String> images = d.getImages() != null
                ? d.getImages().stream()
                    .sorted((a, b) -> a.getDisplayOrder() - b.getDisplayOrder())
                    .map(DestinationImage::getImageUrl)
                    .collect(Collectors.toList())
                : List.of();
        dto.put("images", images);

        // Amenidades como lista de strings
        List<String> amenities = d.getAmenities() != null
                ? d.getAmenities().stream()
                    .map(DestinationAmenity::getAmenityName)
                    .collect(Collectors.toList())
                : List.of();
        dto.put("amenities", amenities);

        // Estrutura de localização compatível com o frontend original
        Map<String, Object> location = new HashMap<>();
        location.put("city", d.getCity());
        location.put("country", d.getCountry());
        location.put("latitude", d.getLatitude());
        location.put("longitude", d.getLongitude());
        dto.put("location", location);

        return dto;
    }
}
