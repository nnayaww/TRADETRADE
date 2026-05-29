package com.tradepay.service;

import com.tradepay.dto.ProductRequest;
import com.tradepay.dto.ProductResponse;
import com.tradepay.entity.Product;
import com.tradepay.entity.User;
import com.tradepay.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public Page<ProductResponse> getAll(Pageable pageable) {
        return productRepository.findByActiveTrue(pageable).map(ProductResponse::from);
    }

    public ProductResponse getById(String id) {
        return ProductResponse.from(findOrThrow(id));
    }

    public Page<ProductResponse> search(String query, Pageable pageable) {
        return productRepository.search(query, pageable).map(ProductResponse::from);
    }

    public List<ProductResponse> getTopSelling(int limit) {
        return productRepository.findTopSelling(Pageable.ofSize(limit))
                .stream().map(ProductResponse::from).toList();
    }

    public List<ProductResponse> getSimilar(String productId) {
        Product p = findOrThrow(productId);
        return productRepository.findByShopNameAndActiveTrueAndIdNot(p.getShopName(), productId)
                .stream().map(ProductResponse::from).toList();
    }

    public List<ProductResponse> getBySellerAndActiveTrue(String sellerId) {
        return productRepository.findBySeller_IdAndActiveTrue(sellerId)
                .stream().map(ProductResponse::from).toList();
    }

    @Transactional
    public ProductResponse create(ProductRequest req, User seller) {
        Product p = Product.builder()
                .name(req.getName())
                .price(req.getPrice())
                .originalPrice(req.getOriginalPrice())
                .description(req.getDescription())
                .imageUrl(req.getImageUrl())
                .shopName(req.getShopName())
                .seller(seller)
                .build();
        return ProductResponse.from(productRepository.save(p));
    }

    @Transactional
    public ProductResponse update(String id, ProductRequest req, User seller) {
        Product p = findOrThrow(id);
        if (!p.getSeller().getId().equals(seller.getId())) {
            throw new SecurityException("Not your product");
        }
        p.setName(req.getName());
        p.setPrice(req.getPrice());
        p.setOriginalPrice(req.getOriginalPrice());
        p.setDescription(req.getDescription());
        p.setImageUrl(req.getImageUrl());
        p.setShopName(req.getShopName());
        return ProductResponse.from(productRepository.save(p));
    }

    @Transactional
    public void delete(String id, User seller) {
        Product p = findOrThrow(id);
        if (!p.getSeller().getId().equals(seller.getId())) {
            throw new SecurityException("Not your product");
        }
        p.setActive(false);
        productRepository.save(p);
    }

    private Product findOrThrow(String id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + id));
    }
}
