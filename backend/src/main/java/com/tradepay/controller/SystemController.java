package com.tradepay.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api")
public class SystemController {

    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("OK from Spring Boot");
    }

    @PostMapping("/event")
    public ResponseEntity<Map<String, String>> receiveEvent(@RequestBody Map<String, Object> payload) {
        Object type = payload.getOrDefault("type", "UNKNOWN");
        log.info("Event received: {}", type);
        return ResponseEntity.ok(Map.of("status", "received", "type", String.valueOf(type)));
    }
}
