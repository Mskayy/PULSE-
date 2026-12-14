package com.pulse.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public class OrderDtos {

    public record PlaceOrderRequest(
            @NotBlank(message = "Full name is required") @Size(max = 120) String customerName,
            @NotBlank(message = "Email is required") @Email String customerEmail,
            @NotBlank(message = "Phone number is required") @Size(max = 30) String customerPhone,
            @NotBlank(message = "City is required") @Size(max = 100) String city,
            @NotBlank(message = "Delivery address is required") @Size(max = 400) String deliveryAddress,
            @Size(max = 1000) String orderNotes,
            String paymentMethod,
            String couponCode,
            String clientOrderKey
    ) {}

    public record OrderItemDto(
            Long id,
            Long productId,
            String productName,
            String variantName,
            BigDecimal unitPrice,
            int quantity,
            BigDecimal lineTotal
    ) {}

    public record OrderDto(
            Long id,
            String orderNumber,
            String customerName,
            String customerEmail,
            String customerPhone,
            String city,
            String deliveryAddress,
            String orderNotes,
            String paymentMethod,
            String paymentStatus,
            String status,
            BigDecimal subtotal,
            BigDecimal shippingFee,
            BigDecimal discountAmount,
            BigDecimal totalAmount,
            String couponCode,
            List<OrderItemDto> items,
            Instant createdAt
    ) {}

    public record OrderTrackDto(
            String orderNumber,
            String status,
            String paymentMethod,
            String city,
            BigDecimal totalAmount,
            List<OrderItemDto> items,
            Instant createdAt
    ) {}

    public record CouponValidationResponse(
            boolean valid,
            String code,
            String description,
            BigDecimal discountAmount,
            String message
    ) {}
}

