package com.zenyatlas.repositories;

import com.zenyatlas.models.TravelPackage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TravelPackageRepository extends JpaRepository<TravelPackage, String> {
    List<TravelPackage> findByAvailableTrue();
    List<TravelPackage> findByAvailableTrueAndCategory(String category);
    List<TravelPackage> findByAvailableTrueAndDestinationNameContainingIgnoreCase(String destination);
}
