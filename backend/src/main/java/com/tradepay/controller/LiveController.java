package com.tradepay.controller;

import com.tradepay.entity.LiveSession;
import com.tradepay.entity.User;
import com.tradepay.service.LiveSessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/live")
@RequiredArgsConstructor
public class LiveController {

    private final LiveSessionService liveSessionService;

    @GetMapping
    public List<LiveSession> getActiveSessions() {
        return liveSessionService.getActiveSessions();
    }

    @PostMapping("/start")
    public ResponseEntity<LiveSession> start(@RequestParam String title,
                                              @AuthenticationPrincipal User seller) {
        return ResponseEntity.ok(liveSessionService.startSession(title, seller));
    }

    @PostMapping("/{sessionId}/end")
    public ResponseEntity<Void> end(@PathVariable String sessionId,
                                     @AuthenticationPrincipal User seller) {
        liveSessionService.endSession(sessionId, seller);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{sessionId}/join")
    public ResponseEntity<Void> join(@PathVariable String sessionId) {
        liveSessionService.joinSession(sessionId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{sessionId}/leave")
    public ResponseEntity<Void> leave(@PathVariable String sessionId) {
        liveSessionService.leaveSession(sessionId);
        return ResponseEntity.noContent().build();
    }

    // WebSocket: buyer sends comment → broadcast to session topic
    @MessageMapping("/live/{sessionId}/comment")
    public void comment(@DestinationVariable String sessionId,
                        @Payload Map<String, String> payload) {
        liveSessionService.broadcastComment(sessionId,
                payload.getOrDefault("user", "Anonymous"),
                payload.getOrDefault("message", ""));
    }
}
