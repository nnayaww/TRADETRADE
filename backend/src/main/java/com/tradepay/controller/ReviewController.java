package com.tradepay.controller;

import com.tradepay.dto.ReviewRequest;
import com.tradepay.entity.Review;
import com.tradepay.entity.User;
import com.tradepay.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products/{productId}/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @GetMapping
    public List<Review> getReviews(@PathVariable String productId) {
        return reviewService.getForProduct(productId);
    }

    @PostMapping
    public ResponseEntity<Review> create(@PathVariable String productId,
                                          @Valid @RequestBody ReviewRequest req,
                                          @AuthenticationPrincipal User buyer) {
        return ResponseEntity.ok(reviewService.create(productId, req, buyer));
    }
}
