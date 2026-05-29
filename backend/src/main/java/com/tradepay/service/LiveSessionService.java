package com.tradepay.service;

import com.tradepay.entity.LiveSession;
import com.tradepay.entity.User;
import com.tradepay.repository.LiveSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class LiveSessionService {

    private final LiveSessionRepository liveSessionRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public List<LiveSession> getActiveSessions() {
        return liveSessionRepository.findByStatusOrderByStartedAtDesc(LiveSession.Status.LIVE);
    }

    @Transactional
    public LiveSession startSession(String title, User seller) {
        // End any existing live session for this seller
        liveSessionRepository.findBySeller_IdAndStatus(seller.getId(), LiveSession.Status.LIVE)
                .ifPresent(s -> {
                    s.setStatus(LiveSession.Status.ENDED);
                    s.setEndedAt(Instant.now());
                    liveSessionRepository.save(s);
                });

        LiveSession session = LiveSession.builder()
                .seller(seller)
                .title(title)
                .build();
        LiveSession saved = liveSessionRepository.save(session);

        // Broadcast to buyers
        messagingTemplate.convertAndSend("/topic/live",
                Map.of("event", "SESSION_STARTED", "sessionId", saved.getId(),
                        "title", saved.getTitle(), "sellerName", seller.getName()));
        return saved;
    }

    @Transactional
    public void endSession(String sessionId, User seller) {
        LiveSession session = liveSessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        if (!session.getSeller().getId().equals(seller.getId())) {
            throw new SecurityException("Not your session");
        }
        session.setStatus(LiveSession.Status.ENDED);
        session.setEndedAt(Instant.now());
        liveSessionRepository.save(session);

        messagingTemplate.convertAndSend("/topic/live",
                Map.of("event", "SESSION_ENDED", "sessionId", sessionId));
    }

    @Transactional
    public void joinSession(String sessionId) {
        liveSessionRepository.findById(sessionId).ifPresent(s -> {
            s.setViewerCount(s.getViewerCount() + 1);
            liveSessionRepository.save(s);
            messagingTemplate.convertAndSend("/topic/live/" + sessionId,
                    Map.of("event", "VIEWER_COUNT", "count", s.getViewerCount()));
        });
    }

    @Transactional
    public void leaveSession(String sessionId) {
        liveSessionRepository.findById(sessionId).ifPresent(s -> {
            s.setViewerCount(Math.max(0, s.getViewerCount() - 1));
            liveSessionRepository.save(s);
            messagingTemplate.convertAndSend("/topic/live/" + sessionId,
                    Map.of("event", "VIEWER_COUNT", "count", s.getViewerCount()));
        });
    }

    public void broadcastComment(String sessionId, String userName, String message) {
        messagingTemplate.convertAndSend("/topic/live/" + sessionId,
                Map.of("event", "COMMENT", "user", userName, "message", message));
    }
}
