package com.zenyatlas.repositories;

import com.zenyatlas.models.Destination;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DestinationRepository extends JpaRepository<Destination, String> {

    List<Destination> findByCategory(String category);

    List<Destination> findByPriceRange(String priceRange);

    List<Destination> findByCountryContainingIgnoreCase(String country);

    @Query("SELECT d FROM Destination d WHERE " +
           "LOWER(d.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(d.city) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(d.country) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(d.description) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Destination> searchDestinations(@Param("query") String query);

    @Query("SELECT d FROM Destination d WHERE " +
           "(:category IS NULL OR d.category = :category) AND " +
           "(:priceRange IS NULL OR d.priceRange = :priceRange) AND " +
           "(:country IS NULL OR LOWER(d.country) LIKE LOWER(CONCAT('%', :country, '%'))) " +
           "ORDER BY d.rating DESC")
    List<Destination> findWithFilters(
        @Param("category") String category,
        @Param("priceRange") String priceRange,
        @Param("country") String country
    );
}
