package com.zenyatlas.controllers;

import com.zenyatlas.repositories.PromotionRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/promotions")
public class PromotionController {

    private final PromotionRepository promotionRepository;

    public PromotionController(PromotionRepository promotionRepository) {
        this.promotionRepository = promotionRepository;
    }

    @GetMapping
    public ResponseEntity<?> getActivePromotions() {
        return ResponseEntity.ok(
            promotionRepository.findActivePromotions(LocalDate.now())
        );
    }
}
