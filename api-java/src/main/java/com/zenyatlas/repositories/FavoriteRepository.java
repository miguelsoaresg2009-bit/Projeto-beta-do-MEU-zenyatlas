package com.zenyatlas.repositories;

import com.zenyatlas.models.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Integer> {
    List<Favorite> findByUserEmailOrderByCreatedAtDesc(String userEmail);
    Optional<Favorite> findByUserEmailAndDestinationId(String userEmail, String destinationId);
    void deleteByUserEmailAndDestinationId(String userEmail, String destinationId);
    boolean existsByUserEmailAndDestinationId(String userEmail, String destinationId);
}
