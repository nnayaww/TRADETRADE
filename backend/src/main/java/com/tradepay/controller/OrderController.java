package com.tradepay.controller;

import com.tradepay.dto.OrderResponse;
import com.tradepay.dto.PlaceOrderRequest;
import com.tradepay.entity.Order;
import com.tradepay.entity.User;
import com.tradepay.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    public ResponseEntity<OrderResponse> place(@Valid @RequestBody PlaceOrderRequest req,
                                                @AuthenticationPrincipal User buyer) {
        return ResponseEntity.ok(orderService.placeOrder(req, buyer));
    }

    @GetMapping("/my")
    public List<OrderResponse> myOrders(@AuthenticationPrincipal User buyer) {
        return orderService.getBuyerOrders(buyer.getId());
    }

    @GetMapping("/seller")
    public List<OrderResponse> sellerOrders(@AuthenticationPrincipal User seller) {
        return orderService.getSellerOrders(seller.getId());
    }

    @GetMapping("/{id}")
    public OrderResponse getById(@PathVariable String id) {
        return orderService.getById(id);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<OrderResponse> updateStatus(@PathVariable String id,
                                                       @RequestParam Order.Status status,
                                                       @AuthenticationPrincipal User seller) {
        return ResponseEntity.ok(orderService.updateStatus(id, status, seller));
    }
}
