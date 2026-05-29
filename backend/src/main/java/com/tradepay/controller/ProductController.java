package com.tradepay.controller;

import com.tradepay.dto.ProductRequest;
import com.tradepay.dto.ProductResponse;
import com.tradepay.entity.User;
import com.tradepay.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public Page<ProductResponse> getAll(@PageableDefault(size = 20) Pageable pageable) {
        return productService.getAll(pageable);
    }

    @GetMapping("/{id}")
    public ProductResponse getById(@PathVariable String id) {
        return productService.getById(id);
    }

    @GetMapping("/search")
    public Page<ProductResponse> search(@RequestParam String q,
                                        @PageableDefault(size = 20) Pageable pageable) {
        return productService.search(q, pageable);
    }

    @GetMapping("/top-selling")
    public List<ProductResponse> topSelling(@RequestParam(defaultValue = "10") int limit) {
        return productService.getTopSelling(limit);
    }

    @GetMapping("/{id}/similar")
    public List<ProductResponse> similar(@PathVariable String id) {
        return productService.getSimilar(id);
    }

    @GetMapping("/seller/mine")
    public List<ProductResponse> myProducts(@AuthenticationPrincipal User seller) {
        return productService.getBySellerAndActiveTrue(seller.getId());
    }

    @PostMapping
    public ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductRequest req,
                                                   @AuthenticationPrincipal User seller) {
        return ResponseEntity.ok(productService.create(req, seller));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductResponse> update(@PathVariable String id,
                                                   @Valid @RequestBody ProductRequest req,
                                                   @AuthenticationPrincipal User seller) {
        return ResponseEntity.ok(productService.update(id, req, seller));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id,
                                        @AuthenticationPrincipal User seller) {
        productService.delete(id, seller);
        return ResponseEntity.noContent().build();
    }
}
