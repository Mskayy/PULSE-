package com.pulse.service;

import com.pulse.dto.CartDtos.*;
import com.pulse.entity.*;
import com.pulse.exception.ApiException;
import com.pulse.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final StoreSettingRepository storeSettingRepository;

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            StoreSettingRepository storeSettingRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.storeSettingRepository = storeSettingRepository;
    }

    @Transactional
    public CartDto getCart(String userEmail, String sessionId) {
        Cart cart = resolveOrCreateCart(userEmail, sessionId);
        return toDto(cart);
    }

    @Transactional
    public CartDto addItem(String userEmail, String sessionId, AddCartItemRequest req) {
        Cart cart = resolveOrCreateCart(userEmail, sessionId);
        Product product = productRepository.findById(req.productId())
                .filter(Product::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));

        ProductVariant variant = null;
        if (req.variantId() != null) {
            variant = product.getVariants().stream()
                    .filter(v -> v.getId().equals(req.variantId()) && v.isActive())
                    .findFirst()
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected finish is unavailable"));
        }

        int availableStock = variant != null ? Math.min(product.getStockQuantity(), variant.getStockQuantity()) : product.getStockQuantity();
        if (availableStock <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This product is currently out of stock");
        }

        Long targetVariantId = variant != null ? variant.getId() : null;
        CartItem existing = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(product.getId()) &&
                        Objects.equals(i.getVariant() != null ? i.getVariant().getId() : null, targetVariantId))
                .findFirst()
                .orElse(null);

        int newQty = (existing != null ? existing.getQuantity() : 0) + req.quantity();
        if (newQty > availableStock) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Requested quantity exceeds available stock (" + availableStock + ")");
        }

        if (existing != null) {
            existing.setQuantity(newQty);
        } else {
            CartItem item = new CartItem();
            item.setCart(cart);
            item.setProduct(product);
            item.setVariant(variant);
            item.setQuantity(newQty);
            cart.getItems().add(item);
        }

        cart = cartRepository.save(cart);
        return toDto(cart);
    }

    @Transactional
    public CartDto updateItem(String userEmail, String sessionId, Long itemId, UpdateCartItemRequest req) {
        Cart cart = resolveOrCreateCart(userEmail, sessionId);
        CartItem item = cartItemRepository.findByIdAndCartId(itemId, cart.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cart item not found"));

        int availableStock = item.getVariant() != null
                ? Math.min(item.getProduct().getStockQuantity(), item.getVariant().getStockQuantity())
                : item.getProduct().getStockQuantity();

        if (req.quantity() > availableStock) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Requested quantity exceeds available stock (" + availableStock + ")");
        }

        item.setQuantity(req.quantity());
        cartItemRepository.save(item);
        return toDto(cartRepository.findById(cart.getId()).orElse(cart));
    }

    @Transactional
    public CartDto removeItem(String userEmail, String sessionId, Long itemId) {
        Cart cart = resolveOrCreateCart(userEmail, sessionId);
        CartItem item = cartItemRepository.findByIdAndCartId(itemId, cart.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cart item not found"));
        cart.getItems().remove(item);
        cartItemRepository.delete(item);
        return toDto(cartRepository.save(cart));
    }

    @Transactional
    public CartDto clearCart(String userEmail, String sessionId) {
        Cart cart = resolveOrCreateCart(userEmail, sessionId);
        cart.getItems().clear();
        cart = cartRepository.save(cart);
        return toDto(cart);
    }

    @Transactional
    public void mergeGuestCartIntoUser(String guestSessionId, User user) {
        if (guestSessionId == null || guestSessionId.isBlank()) return;
        var guestOpt = cartRepository.findBySessionId(guestSessionId);
        if (guestOpt.isEmpty()) return;

        Cart guestCart = guestOpt.get();
        Cart userCart = cartRepository.findByUserId(user.getId()).orElseGet(() -> {
            Cart c = new Cart();
            c.setUser(user);
            return cartRepository.save(c);
        });

        for (CartItem gi : guestCart.getItems()) {
            Long vId = gi.getVariant() != null ? gi.getVariant().getId() : null;
            CartItem match = userCart.getItems().stream()
                    .filter(ui -> ui.getProduct().getId().equals(gi.getProduct().getId()) &&
                            Objects.equals(ui.getVariant() != null ? ui.getVariant().getId() : null, vId))
                    .findFirst()
                    .orElse(null);

            int maxStock = gi.getVariant() != null
                    ? Math.min(gi.getProduct().getStockQuantity(), gi.getVariant().getStockQuantity())
                    : gi.getProduct().getStockQuantity();
            if (maxStock <= 0) continue;

            if (match != null) {
                match.setQuantity(Math.min(maxStock, match.getQuantity() + gi.getQuantity()));
            } else {
                CartItem copy = new CartItem();
                copy.setCart(userCart);
                copy.setProduct(gi.getProduct());
                copy.setVariant(gi.getVariant());
                copy.setQuantity(Math.min(maxStock, gi.getQuantity()));
                userCart.getItems().add(copy);
            }
        }

        cartRepository.save(userCart);
        cartRepository.delete(guestCart);
    }

    public Cart resolveOrCreateCart(String userEmail, String sessionId) {
        if (userEmail != null && !userEmail.isBlank()) {
            User user = userRepository.findByEmailIgnoreCase(userEmail)
                    .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
            return cartRepository.findByUserId(user.getId()).orElseGet(() -> {
                Cart c = new Cart();
                c.setUser(user);
                return cartRepository.save(c);
            });
        }

        String sid = (sessionId != null && !sessionId.isBlank()) ? sessionId.trim() : UUID.randomUUID().toString();
        return cartRepository.findBySessionId(sid).orElseGet(() -> {
            Cart c = new Cart();
            c.setSessionId(sid);
            return cartRepository.save(c);
        });
    }

    public BigDecimal getShippingFeeSetting() {
        return storeSettingRepository.findById("shipping_fee_pkr")
                .map(s -> new BigDecimal(s.getSettingValue()))
                .orElse(new BigDecimal("350"));
    }

    public BigDecimal getFreeShippingThreshold() {
        return storeSettingRepository.findById("free_shipping_threshold_pkr")
                .map(s -> new BigDecimal(s.getSettingValue()))
                .orElse(new BigDecimal("20000"));
    }

    public CartDto toDto(Cart cart) {
        List<CartItemDto> itemDtos = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        int totalItems = 0;

        for (CartItem ci : cart.getItems()) {
            Product p = ci.getProduct();
            ProductVariant v = ci.getVariant();
            BigDecimal unitPrice = p.getPrice().add(v != null ? v.getPriceDelta() : BigDecimal.ZERO);
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(ci.getQuantity()));
            int availableStock = v != null ? Math.min(p.getStockQuantity(), v.getStockQuantity()) : p.getStockQuantity();

            String imgUrl = p.getImages().stream()
                    .filter(ProductImage::isPrimary)
                    .map(ProductImage::getImageUrl)
                    .findFirst()
                    .orElse(p.getImages().isEmpty() ? null : p.getImages().get(0).getImageUrl());

            itemDtos.add(new CartItemDto(
                    ci.getId(),
                    p.getId(),
                    p.getName(),
                    p.getSlug(),
                    imgUrl,
                    v != null ? v.getId() : null,
                    v != null ? v.getName() : null,
                    unitPrice,
                    ci.getQuantity(),
                    availableStock,
                    lineTotal
            ));
            subtotal = subtotal.add(lineTotal);
            totalItems += ci.getQuantity();
        }

        BigDecimal threshold = getFreeShippingThreshold();
        BigDecimal shippingFee = itemDtos.isEmpty() || subtotal.compareTo(threshold) >= 0
                ? BigDecimal.ZERO
                : getShippingFeeSetting();

        return new CartDto(
                cart.getId(),
                cart.getSessionId(),
                itemDtos,
                totalItems,
                subtotal,
                shippingFee,
                threshold,
                subtotal.add(shippingFee)
        );
    }
}

