package com.pulse.controller;

import com.pulse.dto.AdminDtos.*;
import com.pulse.dto.OrderDtos.OrderDto;
import com.pulse.dto.ProductDtos.*;
import com.pulse.entity.*;
import com.pulse.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStats> dashboard() {
        return ResponseEntity.ok(adminService.getDashboard());
    }

    // Products
    @GetMapping("/products")
    public ResponseEntity<List<ProductDto>> listProducts() {
        return ResponseEntity.ok(adminService.getAllProducts());
    }

    @PostMapping("/products")
    public ResponseEntity<ProductDto> createProduct(@Valid @RequestBody AdminProductRequest req) {
        return ResponseEntity.ok(adminService.createProduct(req));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ProductDto> updateProduct(@PathVariable Long id, @Valid @RequestBody AdminProductRequest req) {
        return ResponseEntity.ok(adminService.updateProduct(id, req));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        adminService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) {
        String url = adminService.uploadImage(file);
        return ResponseEntity.ok(Map.of("url", url));
    }

    // Categories
    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDto>> listCategories() {
        return ResponseEntity.ok(adminService.getAllCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<CategoryDto> createCategory(@Valid @RequestBody AdminCategoryRequest req) {
        return ResponseEntity.ok(adminService.saveCategory(null, req));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<CategoryDto> updateCategory(@PathVariable Long id, @Valid @RequestBody AdminCategoryRequest req) {
        return ResponseEntity.ok(adminService.saveCategory(id, req));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        adminService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    // Orders
    @GetMapping("/orders")
    public ResponseEntity<Page<OrderDto>> listOrders(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(adminService.getOrders(search, page, size));
    }

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<OrderDto> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrderStatusRequest req) {
        return ResponseEntity.ok(adminService.updateOrderStatus(id, req.status()));
    }

    // Customers
    @GetMapping("/customers")
    public ResponseEntity<Page<AdminCustomerDto>> listCustomers(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(adminService.getCustomers(search, page, size));
    }

    @GetMapping("/customers/{id}/orders")
    public ResponseEntity<List<OrderDto>> customerOrders(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.getCustomerOrders(id));
    }

    // Coupons
    @GetMapping("/coupons")
    public ResponseEntity<List<Coupon>> listCoupons() {
        return ResponseEntity.ok(adminService.getCoupons());
    }

    @PostMapping("/coupons")
    public ResponseEntity<Coupon> createCoupon(@Valid @RequestBody AdminCouponRequest req) {
        return ResponseEntity.ok(adminService.saveCoupon(null, req));
    }

    @PutMapping("/coupons/{id}")
    public ResponseEntity<Coupon> updateCoupon(@PathVariable Long id, @Valid @RequestBody AdminCouponRequest req) {
        return ResponseEntity.ok(adminService.saveCoupon(id, req));
    }

    @DeleteMapping("/coupons/{id}")
    public ResponseEntity<Void> deleteCoupon(@PathVariable Long id) {
        adminService.deleteCoupon(id);
        return ResponseEntity.noContent().build();
    }

    // Reviews
    @GetMapping("/reviews")
    public ResponseEntity<List<ReviewDto>> listReviews() {
        return ResponseEntity.ok(adminService.getAllReviews());
    }

    @PutMapping("/reviews/{id}/approve")
    public ResponseEntity<ReviewDto> toggleReview(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        return ResponseEntity.ok(adminService.toggleReviewApproval(id, body.getOrDefault("approved", true)));
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long id) {
        adminService.deleteReview(id);
        return ResponseEntity.noContent().build();
    }

    // Banners & Announcements
    @GetMapping("/banners")
    public ResponseEntity<List<Banner>> listBanners() {
        return ResponseEntity.ok(adminService.getAllBanners());
    }

    @PostMapping("/banners")
    public ResponseEntity<Banner> createBanner(@Valid @RequestBody AdminBannerRequest req) {
        return ResponseEntity.ok(adminService.saveBanner(null, req));
    }

    @PutMapping("/banners/{id}")
    public ResponseEntity<Banner> updateBanner(@PathVariable Long id, @Valid @RequestBody AdminBannerRequest req) {
        return ResponseEntity.ok(adminService.saveBanner(id, req));
    }

    @DeleteMapping("/banners/{id}")
    public ResponseEntity<Void> deleteBanner(@PathVariable Long id) {
        adminService.deleteBanner(id);
        return ResponseEntity.noContent().build();
    }

    // Messages & Subscribers
    @GetMapping("/messages")
    public ResponseEntity<List<ContactMessage>> listMessages() {
        return ResponseEntity.ok(adminService.getMessages());
    }

    @PutMapping("/messages/{id}/status")
    public ResponseEntity<ContactMessage> updateMessageStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(adminService.updateMessageStatus(id, body.getOrDefault("status", "READ")));
    }

    @GetMapping("/subscribers")
    public ResponseEntity<List<NewsletterSubscriber>> listSubscribers() {
        return ResponseEntity.ok(adminService.getSubscribers());
    }

    // FAQs, Policies, Settings
    @GetMapping("/faqs")
    public ResponseEntity<List<Faq>> listFaqs() {
        return ResponseEntity.ok(adminService.getAllFaqs());
    }

    @PostMapping("/faqs")
    public ResponseEntity<Faq> createFaq(@Valid @RequestBody AdminFaqRequest req) {
        return ResponseEntity.ok(adminService.saveFaq(null, req));
    }

    @PutMapping("/faqs/{id}")
    public ResponseEntity<Faq> updateFaq(@PathVariable Long id, @Valid @RequestBody AdminFaqRequest req) {
        return ResponseEntity.ok(adminService.saveFaq(id, req));
    }

    @DeleteMapping("/faqs/{id}")
    public ResponseEntity<Void> deleteFaq(@PathVariable Long id) {
        adminService.deleteFaq(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/policies")
    public ResponseEntity<List<Policy>> listPolicies() {
        return ResponseEntity.ok(adminService.getAllPolicies());
    }

    @PutMapping("/policies/{slug}")
    public ResponseEntity<Policy> updatePolicy(@PathVariable String slug, @Valid @RequestBody AdminPolicyRequest req) {
        return ResponseEntity.ok(adminService.updatePolicy(slug, req));
    }

    @PutMapping("/settings")
    public ResponseEntity<Map<String, String>> updateSettings(@RequestBody Map<String, String> updates) {
        return ResponseEntity.ok(adminService.updateSettings(updates));
    }
}

