package com.pulse.controller;

import com.pulse.dto.CartDtos.*;
import com.pulse.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ResponseEntity<CartDto> getCart(
            Authentication auth,
            @RequestHeader(value = "X-Cart-Session", required = false) String sessionId) {
        CartDto cart = cartService.getCart(auth != null ? auth.getName() : null, sessionId);
        return withSessionHeader(cart);
    }

    @PostMapping("/items")
    public ResponseEntity<CartDto> addItem(
            Authentication auth,
            @RequestHeader(value = "X-Cart-Session", required = false) String sessionId,
            @Valid @RequestBody AddCartItemRequest req) {
        CartDto cart = cartService.addItem(auth != null ? auth.getName() : null, sessionId, req);
        return withSessionHeader(cart);
    }

    @PutMapping("/items/{id}")
    public ResponseEntity<CartDto> updateItem(
            Authentication auth,
            @RequestHeader(value = "X-Cart-Session", required = false) String sessionId,
            @PathVariable Long id,
            @Valid @RequestBody UpdateCartItemRequest req) {
        CartDto cart = cartService.updateItem(auth != null ? auth.getName() : null, sessionId, id, req);
        return withSessionHeader(cart);
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<CartDto> removeItem(
            Authentication auth,
            @RequestHeader(value = "X-Cart-Session", required = false) String sessionId,
            @PathVariable Long id) {
        CartDto cart = cartService.removeItem(auth != null ? auth.getName() : null, sessionId, id);
        return withSessionHeader(cart);
    }

    @DeleteMapping
    public ResponseEntity<CartDto> clearCart(
            Authentication auth,
            @RequestHeader(value = "X-Cart-Session", required = false) String sessionId) {
        CartDto cart = cartService.clearCart(auth != null ? auth.getName() : null, sessionId);
        return withSessionHeader(cart);
    }

    private ResponseEntity<CartDto> withSessionHeader(CartDto cart) {
        if (cart.sessionId() != null) {
            return ResponseEntity.ok().header("X-Cart-Session", cart.sessionId()).body(cart);
        }
        return ResponseEntity.ok(cart);
    }
}

