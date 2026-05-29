package com.tradepay.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class PlaceOrderRequest {
    @NotEmpty
    private List<OrderItemRequest> items;
    @NotBlank
    private String shippingAddress;
    @NotBlank
    private String paymentMethod;

    @Data
    public static class OrderItemRequest {
        private String productId;
        private int quantity;
    }
}
