package com.tradepay.dto;

import com.tradepay.entity.Order;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Data
public class OrderResponse {
    private String id;
    private String buyerId;
    private List<ItemDto> items;
    private BigDecimal total;
    private String status;
    private String trackingId;
    private String shippingAddress;
    private String paymentMethod;
    private Instant createdAt;
    private Instant updatedAt;

    @Data
    public static class ItemDto {
        private String productId;
        private String productName;
        private String imageUrl;
        private int quantity;
        private BigDecimal unitPrice;
    }

    public static OrderResponse from(Order o) {
        OrderResponse r = new OrderResponse();
        r.id = o.getId();
        r.buyerId = o.getBuyer().getId();
        r.total = o.getTotal();
        r.status = o.getStatus().name();
        r.trackingId = o.getTrackingId();
        r.shippingAddress = o.getShippingAddress();
        r.paymentMethod = o.getPaymentMethod();
        r.createdAt = o.getCreatedAt();
        r.updatedAt = o.getUpdatedAt();
        r.items = o.getItems().stream().map(i -> {
            ItemDto d = new ItemDto();
            d.productId = i.getProduct().getId();
            d.productName = i.getProduct().getName();
            d.imageUrl = i.getProduct().getImageUrl();
            d.quantity = i.getQuantity();
            d.unitPrice = i.getUnitPrice();
            return d;
        }).toList();
        return r;
    }
}
