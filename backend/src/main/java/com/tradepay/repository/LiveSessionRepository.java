package com.tradepay.repository;

import com.tradepay.entity.LiveSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LiveSessionRepository extends JpaRepository<LiveSession, String> {
    List<LiveSession> findByStatusOrderByStartedAtDesc(LiveSession.Status status);
    Optional<LiveSession> findBySeller_IdAndStatus(String sellerId, LiveSession.Status status);
}
