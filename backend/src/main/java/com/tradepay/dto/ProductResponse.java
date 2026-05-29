package com.tradepay.dto;

import com.tradepay.entity.Product;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Data
public class ProductResponse {
    private String id;
    private String name;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private String description;
    private String imageUrl;
    private String shopName;
    private int soldCount;
    private BigDecimal rating;
    private String sellerId;
    private Instant createdAt;

    public static ProductResponse from(Product p) {
        ProductResponse r = new ProductResponse();
        r.id = p.getId();
        r.name = p.getName();
        r.price = p.getPrice();
        r.originalPrice = p.getOriginalPrice();
        r.description = p.getDescription();
        r.imageUrl = p.getImageUrl();
        r.shopName = p.getShopName();
        r.soldCount = p.getSoldCount();
        r.rating = p.getRating();
        r.sellerId = p.getSeller().getId();
        r.createdAt = p.getCreatedAt();
        return r;
    }
}
