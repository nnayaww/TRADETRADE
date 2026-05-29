package com.tradepay.service;

import com.tradepay.dto.OrderResponse;
import com.tradepay.dto.PlaceOrderRequest;
import com.tradepay.entity.*;
import com.tradepay.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final NotificationRepository notificationRepository;

    @Transactional
    public OrderResponse placeOrder(PlaceOrderRequest req, User buyer) {
        Wallet wallet = walletRepository.findByUser_Id(buyer.getId())
                .orElseThrow(() -> new IllegalStateException("Wallet not found"));

        // Build order items and calculate total
        Order order = Order.builder()
                .buyer(buyer)
                .shippingAddress(req.getShippingAddress())
                .paymentMethod(req.getPaymentMethod())
                .trackingId("TRK" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .build();

        BigDecimal total = BigDecimal.ZERO;
        for (PlaceOrderRequest.OrderItemRequest itemReq : req.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new IllegalArgumentException("Product not found: " + itemReq.getProductId()));
            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            total = total.add(lineTotal);

            OrderItem item = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(itemReq.getQuantity())
                    .unitPrice(product.getPrice())
                    .build();
            order.getItems().add(item);

            // Increment sold count
            product.setSoldCount(product.getSoldCount() + itemReq.getQuantity());
            productRepository.save(product);
        }

        order.setTotal(total);

        // Deduct from wallet
        if (wallet.getBalance().compareTo(total) < 0) {
            throw new IllegalStateException("Insufficient wallet balance");
        }
        wallet.setBalance(wallet.getBalance().subtract(total));
        walletRepository.save(wallet);

        Order saved = orderRepository.save(order);

        // Record transaction
        transactionRepository.save(Transaction.builder()
                .user(buyer)
                .type(Transaction.Type.PAYMENT)
                .amount(total)
                .description("Order #" + saved.getId().substring(saved.getId().length() - 6))
                .order(saved)
                .build());

        // Notify buyer
        notificationRepository.save(Notification.builder()
                .user(buyer)
                .title("Order Placed")
                .body("Your order has been placed. Tracking: " + saved.getTrackingId())
                .type(Notification.Type.ORDER)
                .build());

        return OrderResponse.from(saved);
    }

    public List<OrderResponse> getBuyerOrders(String buyerId) {
        return orderRepository.findByBuyer_IdOrderByCreatedAtDesc(buyerId)
                .stream().map(OrderResponse::from).toList();
    }

    public List<OrderResponse> getSellerOrders(String sellerId) {
        return orderRepository.findByItems_Product_Seller_IdOrderByCreatedAtDesc(sellerId)
                .stream().map(OrderResponse::from).toList();
    }

    public OrderResponse getById(String id) {
        return OrderResponse.from(orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found")));
    }

    @Transactional
    public OrderResponse updateStatus(String orderId, Order.Status status, User seller) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        order.setStatus(status);
        Order saved = orderRepository.save(order);

        // Notify buyer
        notificationRepository.save(Notification.builder()
                .user(saved.getBuyer())
                .title("Order Update")
                .body("Your order status is now: " + status.name())
                .type(Notification.Type.ORDER)
                .build());

        return OrderResponse.from(saved);
    }
}
