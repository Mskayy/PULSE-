package com.pulse.dto;

import com.pulse.dto.OrderDtos.OrderDto;
import com.pulse.dto.ProductDtos.ProductDto;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public class AdminDtos {

    public record DashboardStats(
            BigDecimal totalSales,
            long totalOrders,
            long totalProducts,
            long totalCustomers,
            List<ProductDto> lowStockProducts,
            List<OrderDto> recentOrders
    ) {}

    public record ProductImageInput(
            @NotBlank String imageUrl,
            String altText,
            boolean isPrimary,
            int displayOrder
    ) {}

    public record ProductVariantInput(
            @NotBlank String name,
            String colorHex,
            String skuSuffix,
            BigDecimal priceDelta,
            @Min(0) int stockQuantity,
            boolean active
    ) {}

    public record ProductSpecInput(
            @NotBlank String specLabel,
            @NotBlank String specValue,
            int displayOrder
    ) {}

    public record AdminProductRequest(
            Long categoryId,
            @NotBlank String name,
            @NotBlank String slug,
            String tagline,
            String shortDescription,
            @NotBlank String description,
            @NotNull @Min(0) BigDecimal price,
            BigDecimal compareAtPrice,
            @Min(0) int stockQuantity,
            @NotBlank String sku,
            boolean featured,
            boolean active,
            List<ProductImageInput> images,
            List<ProductVariantInput> variants,
            List<ProductSpecInput> specs
    ) {}

    public record AdminCategoryRequest(
            @NotBlank String name,
            @NotBlank String slug,
            String description,
            int displayOrder,
            boolean active
    ) {}

    public record UpdateOrderStatusRequest(
            @NotBlank String status
    ) {}

    public record AdminCustomerDto(
            Long id,
            String fullName,
            String email,
            String phone,
            boolean active,
            long orderCount,
            BigDecimal totalSpent,
            Instant createdAt
    ) {}

    public record AdminCouponRequest(
            @NotBlank String code,
            String description,
            @NotBlank String discountType,
            @NotNull BigDecimal discountValue,
            BigDecimal minOrderAmount,
            BigDecimal maxDiscountAmount,
            Integer usageLimit,
            boolean active,
            Instant expiresAt
    ) {}

    public record AdminBannerRequest(
            @NotBlank String placement,
            @NotBlank String title,
            String subtitle,
            String ctaLabel,
            String ctaLink,
            boolean active
    ) {}

    public record AdminFaqRequest(
            @NotBlank String category,
            @NotBlank String question,
            @NotBlank String answer,
            int displayOrder,
            boolean active
    ) {}

    public record AdminPolicyRequest(
            @NotBlank String title,
            @NotBlank String content
    ) {}
}

