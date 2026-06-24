package com.zenyatlas.controllers;

import com.zenyatlas.repositories.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final DestinationRepository destinationRepository;
    private final TravelPackageRepository packageRepository;
    private final BookingRepository bookingRepository;

    public AdminController(UserRepository userRepository,
                           DestinationRepository destinationRepository,
                           TravelPackageRepository packageRepository,
                           BookingRepository bookingRepository) {
        this.userRepository = userRepository;
        this.destinationRepository = destinationRepository;
        this.packageRepository = packageRepository;
        this.bookingRepository = bookingRepository;
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total_users", userRepository.count());
        stats.put("total_destinations", destinationRepository.count());
        stats.put("total_packages", packageRepository.findByAvailableTrue().size());
        stats.put("total_bookings", bookingRepository.count());
        stats.put("confirmed_bookings", bookingRepository.countByStatus("confirmed"));
        stats.put("pending_bookings", bookingRepository.countByStatus("pending"));

        BigDecimal revenue = bookingRepository.sumConfirmedRevenue();
        stats.put("total_revenue", revenue != null ? revenue : BigDecimal.ZERO);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/bookings")
    public ResponseEntity<?> getAllBookings() {
        return ResponseEntity.ok(bookingRepository.findAllByOrderByCreatedAtDesc());
    }

    @PutMapping("/bookings/{id}/status")
    public ResponseEntity<?> updateBookingStatus(@PathVariable String id,
                                                  @RequestParam String status) {
        return bookingRepository.findById(id).map(booking -> {
            booking.setStatus(status);
            bookingRepository.save(booking);
            return ResponseEntity.ok(Map.of("message", "Status atualizado: " + status));
        }).orElse(ResponseEntity.notFound().build());
    }
}
