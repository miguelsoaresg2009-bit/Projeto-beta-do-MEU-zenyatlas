package com.zenyatlas.repositories;

import com.zenyatlas.models.UserSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface UserSessionRepository extends JpaRepository<UserSession, String> {
    Optional<UserSession> findByIdAndExpiresAtAfter(String id, LocalDateTime now);
    void deleteByUserId(String userId);
}
