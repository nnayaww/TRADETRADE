package com.tradepay.repository;

import com.tradepay.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, String> {
    List<Order> findByBuyer_IdOrderByCreatedAtDesc(String buyerId);
    List<Order> findByItems_Product_Seller_IdOrderByCreatedAtDesc(String sellerId);
}
