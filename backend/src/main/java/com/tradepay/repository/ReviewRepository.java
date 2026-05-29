package com.tradepay.repository;

import com.tradepay.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, String> {
    List<Review> findByProduct_IdOrderByCreatedAtDesc(String productId);
    boolean existsByProduct_IdAndBuyer_Id(String productId, String buyerId);
}
