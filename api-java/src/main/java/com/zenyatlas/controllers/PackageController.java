package com.zenyatlas.controllers;

import com.zenyatlas.models.TravelPackage;
import com.zenyatlas.models.PackageInclude;
import com.zenyatlas.repositories.TravelPackageRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/packages")
public class PackageController {

    private final TravelPackageRepository packageRepository;

    public PackageController(TravelPackageRepository packageRepository) {
        this.packageRepository = packageRepository;
    }

    @GetMapping
    public ResponseEntity<?> getAllPackages(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String destination) {

        List<TravelPackage> packages;

        if (category != null && !category.isBlank()) {
            packages = packageRepository.findByAvailableTrueAndCategory(category);
        } else if (destination != null && !destination.isBlank()) {
            packages = packageRepository.findByAvailableTrueAndDestinationNameContainingIgnoreCase(destination);
        } else {
            packages = packageRepository.findByAvailableTrue();
        }

        List<Map<String, Object>> result = packages.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getPackageById(@PathVariable String id) {
        return packageRepository.findById(id)
                .map(p -> ResponseEntity.ok(toDTO(p)))
                .orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> toDTO(TravelPackage p) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", p.getId());
        dto.put("name", p.getName());
        dto.put("description", p.getDescription());
        dto.put("destination_id", p.getDestinationId());
        dto.put("destination_name", p.getDestinationName());
        dto.put("duration_days", p.getDurationDays());
        dto.put("duration_nights", p.getDurationNights());
        dto.put("price", p.getPrice());
        dto.put("category", p.getCategory());
        dto.put("available", p.getAvailable());
        dto.put("created_at", p.getCreatedAt());

        // Inclusos como lista de Maps (compatível com frontend)
        List<Map<String, Object>> includes = p.getIncludes() != null
                ? p.getIncludes().stream().map(inc -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("id", inc.getId().toString());
                    item.put("name", inc.getItemName());
                    return item;
                }).collect(Collectors.toList())
                : List.of();
        dto.put("includes", includes);

        return dto;
    }
}
