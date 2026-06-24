package com.zenyatlas.controllers;

import com.zenyatlas.models.Booking;
import com.zenyatlas.models.User;
import com.zenyatlas.repositories.BookingRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingRepository bookingRepository;

    public BookingController(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody Map<String, Object> body, Authentication auth) {
        try {
            User user = (User) auth.getPrincipal();

            Booking booking = new Booking();
            booking.setId(UUID.randomUUID().toString());
            booking.setUserId(user.getId());
            booking.setUserName(user.getName());
            booking.setUserEmail(user.getEmail());

            // Dados do formulário
            List<Map<String, Object>> passengers = (List<Map<String, Object>>) body.get("passengers");
            String phone = passengers != null && !passengers.isEmpty()
                    ? (String) passengers.get(0).get("phone") : "";
            booking.setUserPhone(phone != null ? phone : "");

            booking.setDestinationId((String) body.get("destination_id"));
            booking.setDestinationName((String) body.get("destination_name"));
            booking.setPackageId((String) body.get("package_id"));
            booking.setPackageName((String) body.get("package_name"));

            String travelDateStr = (String) body.get("travel_date");
            booking.setTravelDate(LocalDate.parse(travelDateStr));

            Object priceObj = body.get("total_price");
            if (priceObj instanceof Number) {
                booking.setTotalPrice(BigDecimal.valueOf(((Number) priceObj).doubleValue()));
            }

            booking.setTransportMethod((String) body.get("transport_method"));
            booking.setPaymentMethod((String) body.get("payment_method"));

            bookingRepository.save(booking);

            return ResponseEntity.ok(Map.of(
                "id", booking.getId(),
                "message", "Reserva criada com sucesso!"
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Erro ao criar reserva: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getUserBookings(Authentication auth) {
        User user = (User) auth.getPrincipal();
        List<Booking> bookings = bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        return ResponseEntity.ok(bookings.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @PutMapping("/{id}/payment")
    public ResponseEntity<?> updatePayment(@PathVariable String id,
                                           @RequestBody Map<String, Object> body,
                                           Authentication auth) {
        return bookingRepository.findById(id).map(booking -> {
            User user = (User) auth.getPrincipal();
            if (!booking.getUserId().equals(user.getId())) {
                return ResponseEntity.status(403).body(Map.of("error", "Acesso negado"));
            }
            booking.setPaymentStatus((String) body.get("payment_status"));
            booking.setStatus((String) body.getOrDefault("status", "confirmed"));
            bookingRepository.save(booking);
            return ResponseEntity.ok(Map.of("message", "Pagamento atualizado com sucesso"));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> cancelBooking(@PathVariable String id, Authentication auth) {
        return bookingRepository.findById(id).map(booking -> {
            User user = (User) auth.getPrincipal();
            if (!booking.getUserId().equals(user.getId())) {
                return ResponseEntity.status(403).body(Map.of("error", "Acesso negado"));
            }
            booking.setStatus("cancelled");
            bookingRepository.save(booking);
            return ResponseEntity.ok(Map.of("message", "Reserva cancelada com sucesso"));
        }).orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> toDTO(Booking b) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", b.getId());
        dto.put("user_id", b.getUserId());
        dto.put("user_name", b.getUserName());
        dto.put("user_email", b.getUserEmail());
        dto.put("user_phone", b.getUserPhone());
        dto.put("destination_id", b.getDestinationId());
        dto.put("destination_name", b.getDestinationName());
        dto.put("package_id", b.getPackageId());
        dto.put("package_name", b.getPackageName());
        dto.put("travel_date", b.getTravelDate());
        dto.put("total_price", b.getTotalPrice());
        dto.put("status", b.getStatus());
        dto.put("payment_status", b.getPaymentStatus());
        dto.put("transport_method", b.getTransportMethod());
        dto.put("payment_method", b.getPaymentMethod());
        dto.put("created_at", b.getCreatedAt());
        dto.put("passengers", List.of());
        return dto;
    }
}
