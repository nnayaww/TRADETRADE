package com.tradepay.service;

import com.tradepay.dto.ReviewRequest;
import com.tradepay.entity.Product;
import com.tradepay.entity.Review;
import com.tradepay.entity.User;
import com.tradepay.repository.ProductRepository;
import com.tradepay.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;

    public List<Review> getForProduct(String productId) {
        return reviewRepository.findByProduct_IdOrderByCreatedAtDesc(productId);
    }

    @Transactional
    public Review create(String productId, ReviewRequest req, User buyer) {
        if (reviewRepository.existsByProduct_IdAndBuyer_Id(productId, buyer.getId())) {
            throw new IllegalStateException("You already reviewed this product");
        }
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

        Review review = Review.builder()
                .product(product)
                .buyer(buyer)
                .rating(req.getRating())
                .comment(req.getComment())
                .build();
        Review saved = reviewRepository.save(review);

        // Recalculate product rating
        List<Review> all = reviewRepository.findByProduct_IdOrderByCreatedAtDesc(productId);
        double avg = all.stream().mapToInt(Review::getRating).average().orElse(0);
        product.setRating(BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
        productRepository.save(product);

        return saved;
    }
}
