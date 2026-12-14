package com.pulse.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public class CartDtos {

    public record AddCartItemRequest(
            @NotNull(message = "Product ID is required") Long productId,
            Long variantId,
            @Min(value = 1, message = "Quantity must be at least 1") int quantity
    ) {}

    public record UpdateCartItemRequest(
            @Min(value = 1, message = "Quantity must be at least 1") int quantity
    ) {}

    public record CartItemDto(
            Long id,
            Long productId,
            String productName,
            String productSlug,
            String imageUrl,
            Long variantId,
            String variantName,
            BigDecimal unitPrice,
            int quantity,
            int availableStock,
            BigDecimal lineTotal
    ) {}

    public record CartDto(
            Long id,
            String sessionId,
            List<CartItemDto> items,
            int totalItems,
            BigDecimal subtotal,
            BigDecimal shippingFee,
            BigDecimal freeShippingThreshold,
            BigDecimal total
    ) {}
}

