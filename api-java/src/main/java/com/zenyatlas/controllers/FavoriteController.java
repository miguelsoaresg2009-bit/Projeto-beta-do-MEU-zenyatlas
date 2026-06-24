package com.zenyatlas.controllers;

import com.zenyatlas.models.Favorite;
import com.zenyatlas.models.User;
import com.zenyatlas.repositories.DestinationRepository;
import com.zenyatlas.repositories.FavoriteRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {

    private final FavoriteRepository favoriteRepository;
    private final DestinationRepository destinationRepository;

    public FavoriteController(FavoriteRepository favoriteRepository,
                              DestinationRepository destinationRepository) {
        this.favoriteRepository = favoriteRepository;
        this.destinationRepository = destinationRepository;
    }

    @GetMapping
    public ResponseEntity<?> getFavorites(Authentication auth) {
        User user = (User) auth.getPrincipal();
        List<Favorite> favorites = favoriteRepository.findByUserEmailOrderByCreatedAtDesc(user.getEmail());

        List<Map<String, Object>> result = favorites.stream().map(f -> {
            Map<String, Object> dto = new HashMap<>();
            dto.put("id", f.getId());
            dto.put("user_email", f.getUserEmail());
            dto.put("destination_id", f.getDestinationId());
            dto.put("created_at", f.getCreatedAt());

            // Buscar nome do destino
            destinationRepository.findById(f.getDestinationId())
                    .ifPresent(d -> dto.put("destination_name", d.getName()));

            return dto;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<?> addFavorite(@RequestBody Map<String, Object> body, Authentication auth) {
        try {
            User user = (User) auth.getPrincipal();
            String destinationId = (String) body.get("destination_id");

            if (favoriteRepository.existsByUserEmailAndDestinationId(user.getEmail(), destinationId)) {
                return ResponseEntity.ok(Map.of("message", "Já está nos favoritos"));
            }

            Favorite favorite = new Favorite();
            favorite.setUserEmail(user.getEmail());
            favorite.setDestinationId(destinationId);
            favoriteRepository.save(favorite);

            return ResponseEntity.ok(Map.of("message", "Adicionado aos favoritos!"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Erro ao adicionar favorito"));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> removeFavorite(@PathVariable Integer id, Authentication auth) {
        User user = (User) auth.getPrincipal();
        return favoriteRepository.findById(id)
                .filter(f -> f.getUserEmail().equals(user.getEmail()))
                .map(f -> {
                    favoriteRepository.delete(f);
                    return ResponseEntity.ok(Map.of("message", "Removido dos favoritos"));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/by-destination/{destinationId}")
    public ResponseEntity<?> removeByDestination(@PathVariable String destinationId, Authentication auth) {
        User user = (User) auth.getPrincipal();
        favoriteRepository.deleteByUserEmailAndDestinationId(user.getEmail(), destinationId);
        return ResponseEntity.ok(Map.of("message", "Removido dos favoritos"));
    }
}
