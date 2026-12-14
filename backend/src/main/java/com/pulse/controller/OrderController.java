package com.pulse.controller;

import com.pulse.dto.OrderDtos.*;
import com.pulse.service.CartService;
import com.pulse.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class OrderController {

    private final OrderService orderService;
    private final CartService cartService;

    public OrderController(OrderService orderService, CartService cartService) {
        this.orderService = orderService;
        this.cartService = cartService;
    }

    @PostMapping("/orders")
    public ResponseEntity<OrderDto> placeOrder(
            Authentication auth,
            @RequestHeader(value = "X-Cart-Session", required = false) String sessionId,
            @Valid @RequestBody PlaceOrderRequest req) {
        return ResponseEntity.ok(orderService.placeOrder(auth != null ? auth.getName() : null, sessionId, req));
    }

    @GetMapping("/orders/my-orders")
    public ResponseEntity<List<OrderDto>> myOrders(Authentication auth) {
        return ResponseEntity.ok(orderService.getMyOrders(auth.getName()));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<OrderDto> getOrder(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(orderService.getMyOrderById(auth.getName(), id));
    }

    @GetMapping("/orders/track")
    public ResponseEntity<OrderTrackDto> trackOrder(
            @RequestParam String orderNumber,
            @RequestParam String email) {
        return ResponseEntity.ok(orderService.trackOrder(orderNumber, email));
    }

    @PostMapping("/coupons/validate")
    public ResponseEntity<CouponValidationResponse> validateCoupon(
            Authentication auth,
            @RequestHeader(value = "X-Cart-Session", required = false) String sessionId,
            @RequestBody Map<String, String> payload) {
        String code = payload.getOrDefault("code", "");
        BigDecimal subtotal = cartService.getCart(auth != null ? auth.getName() : null, sessionId).subtotal();
        return ResponseEntity.ok(orderService.validateCoupon(code, subtotal));
    }
}

