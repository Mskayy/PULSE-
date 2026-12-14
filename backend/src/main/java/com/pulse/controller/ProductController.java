package com.pulse.controller;

import com.pulse.dto.ProductDtos.*;
import com.pulse.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping("/products")
    public ResponseEntity<Page<ProductDto>> listProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean inStock,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(productService.getProducts(search, category, minPrice, maxPrice, inStock, sort, page, size));
    }

    @GetMapping("/products/featured")
    public ResponseEntity<List<ProductDto>> featured() {
        return ResponseEntity.ok(productService.getFeaturedProducts());
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ProductDto> byId(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getById(id));
    }

    @GetMapping("/products/slug/{slug}")
    public ResponseEntity<ProductDto> bySlug(@PathVariable String slug) {
        return ResponseEntity.ok(productService.getBySlug(slug));
    }

    @GetMapping("/products/{id}/reviews")
    public ResponseEntity<List<ReviewDto>> reviews(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductReviews(id));
    }

    @PostMapping("/products/{id}/reviews")
    public ResponseEntity<ReviewDto> addReview(
            @PathVariable Long id,
            @Valid @RequestBody CreateReviewRequest req,
            Authentication authentication) {
        return ResponseEntity.ok(productService.addReview(id, authentication.getName(), req));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDto>> categories() {
        return ResponseEntity.ok(productService.getCategories());
    }
}

