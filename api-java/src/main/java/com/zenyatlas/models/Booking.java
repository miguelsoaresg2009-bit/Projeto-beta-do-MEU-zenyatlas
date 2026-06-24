package com.zenyatlas.models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Booking {

    @Id
    @Column(name = "id", length = 50)
    private String id;

    @Column(name = "user_id", length = 50, nullable = false)
    private String userId;

    @Column(name = "user_name", length = 255, nullable = false)
    private String userName;

    @Column(name = "user_email", length = 255, nullable = false)
    private String userEmail;

    @Column(name = "user_phone", length = 50, nullable = false)
    private String userPhone;

    @Column(name = "destination_id", length = 50)
    private String destinationId;

    @Column(name = "destination_name", length = 255)
    private String destinationName;

    @Column(name = "package_id", length = 50)
    private String packageId;

    @Column(name = "package_name", length = 255)
    private String packageName;

    @Column(name = "travel_date", nullable = false)
    private LocalDate travelDate;

    @Column(name = "total_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPrice;

    @Column(name = "status", length = 50)
    private String status = "pending";

    @Column(name = "payment_status", length = 50)
    private String paymentStatus = "pending";

    @Column(name = "transport_method", length = 50)
    private String transportMethod;

    @Column(name = "payment_method", length = 50)
    private String paymentMethod;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
