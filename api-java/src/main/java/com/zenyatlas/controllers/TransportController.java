package com.zenyatlas.controllers;

import com.zenyatlas.models.UserSession;
import com.zenyatlas.repositories.UserSessionRepository;
import jakarta.persistence.*;
import lombok.Data;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

// Modelo inline simples para Transporte
@Entity
@Table(name = "transports")
@Data
class Transport {
    @Id
    @Column(name = "id", length = 50)
    private String id;

    @Column(name = "origin", length = 255, nullable = false)
    private String origin;

    @Column(name = "destination", length = 255, nullable = false)
    private String destination;

    @Column(name = "transport_type", length = 50)
    private String transportType;

    @Column(name = "price", precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "duration", length = 50)
    private String duration;

    @Column(name = "available_seats")
    private Integer availableSeats;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); }
}

// Repository inline
interface TransportRepository extends org.springframework.data.jpa.repository.JpaRepository<Transport, String> {
    List<Transport> findByOriginContainingIgnoreCaseOrDestinationContainingIgnoreCase(String origin, String destination);
}

@RestController
@RequestMapping("/api/transports")
public class TransportController {

    private final TransportRepository transportRepository;

    public TransportController(TransportRepository transportRepository) {
        this.transportRepository = transportRepository;
    }

    @GetMapping
    public ResponseEntity<?> getTransports(
            @RequestParam(required = false) String origin,
            @RequestParam(required = false) String destination) {

        List<Transport> transports;

        if (origin != null || destination != null) {
            String o = origin != null ? origin : "";
            String d = destination != null ? destination : "";
            transports = transportRepository
                    .findByOriginContainingIgnoreCaseOrDestinationContainingIgnoreCase(o, d);
        } else {
            transports = transportRepository.findAll();
        }

        return ResponseEntity.ok(transports);
    }
}
