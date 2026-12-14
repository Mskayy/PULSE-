package com.pulse.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public class ProductDtos {

    public record CategoryDto(
            Long id,
            String name,
            String slug,
            String description,
            int displayOrder,
            boolean active
    ) {}

    public record ProductImageDto(
            Long id,
            String imageUrl,
            String altText,
            boolean isPrimary,
            int displayOrder
    ) {}

    public record ProductVariantDto(
            Long id,
            String name,
            String colorHex,
            String skuSuffix,
            BigDecimal priceDelta,
            int stockQuantity,
            boolean active
    ) {}

    public record ProductSpecDto(
            Long id,
            String specLabel,
            String specValue,
            int displayOrder
    ) {}

    public record ProductDto(
            Long id,
            Long categoryId,
            String categoryName,
            String categorySlug,
            String name,
            String slug,
            String tagline,
            String shortDescription,
            String description,
            BigDecimal price,
            BigDecimal compareAtPrice,
            int stockQuantity,
            String sku,
            boolean featured,
            boolean active,
            List<ProductImageDto> images,
            List<ProductVariantDto> variants,
            List<ProductSpecDto> specs,
            Instant createdAt
    ) {}

    public record ReviewDto(
            Long id,
            String authorName,
            int rating,
            String title,
            String comment,
            boolean isDemo,
            boolean approved,
            Instant createdAt
    ) {}

    public record CreateReviewRequest(
            int rating,
            @NotBlank @Size(max = 160) String title,
            @NotBlank @Size(max = 2000) String comment
    ) {}
}

