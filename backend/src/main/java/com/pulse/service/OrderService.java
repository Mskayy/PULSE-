package com.pulse.service;

import com.pulse.dto.OrderDtos.*;
import com.pulse.entity.*;
import com.pulse.exception.ApiException;
import com.pulse.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final CouponRepository couponRepository;
    private final CouponRedemptionRepository couponRedemptionRepository;
    private final UserRepository userRepository;
    private final CartService cartService;

    public OrderService(
            OrderRepository orderRepository,
            PaymentRepository paymentRepository,
            CartRepository cartRepository,
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            CouponRepository couponRepository,
            CouponRedemptionRepository couponRedemptionRepository,
            UserRepository userRepository,
            CartService cartService) {
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.couponRepository = couponRepository;
        this.couponRedemptionRepository = couponRedemptionRepository;
        this.userRepository = userRepository;
        this.cartService = cartService;
    }

    @Transactional
    public OrderDto placeOrder(String userEmail, String sessionId, PlaceOrderRequest req) {
        if (req.clientOrderKey() != null && !req.clientOrderKey().isBlank()) {
            var existing = orderRepository.findByClientOrderKey(req.clientOrderKey().trim());
            if (existing.isPresent()) {
                return toDto(existing.get());
            }
        }

        Cart cart = cartService.resolveOrCreateCart(userEmail, sessionId);
        if (cart.getItems().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Your shopping bag is empty");
        }

        Order.PaymentMethod paymentMethod = Order.PaymentMethod.COD;
        if (req.paymentMethod() != null && !req.paymentMethod().isBlank()) {
            try {
                paymentMethod = Order.PaymentMethod.valueOf(req.paymentMethod().trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported payment method");
            }
        }

        User user = null;
        if (userEmail != null && !userEmail.isBlank()) {
            user = userRepository.findByEmailIgnoreCase(userEmail).orElse(null);
        }

        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setUser(user);
        order.setClientOrderKey(req.clientOrderKey() != null && !req.clientOrderKey().isBlank() ? req.clientOrderKey().trim() : null);
        order.setCustomerName(req.customerName().trim());
        order.setCustomerEmail(req.customerEmail().trim().toLowerCase());
        order.setCustomerPhone(req.customerPhone().trim());
        order.setCity(req.city().trim());
        order.setDeliveryAddress(req.deliveryAddress().trim());
        order.setOrderNotes(req.orderNotes() != null ? req.orderNotes().trim() : null);
        order.setPaymentMethod(paymentMethod);
        order.setStatus(Order.OrderStatus.PENDING);

        BigDecimal subtotal = BigDecimal.ZERO;

        for (CartItem ci : cart.getItems()) {
            Product product = productRepository.findById(ci.getProduct().getId())
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Product no longer available"));
            if (!product.isActive()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, product.getName() + " is no longer available");
            }

            ProductVariant variant = null;
            if (ci.getVariant() != null) {
                variant = variantRepository.findById(ci.getVariant().getId())
                        .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected finish is no longer available"));
                if (variant.getStockQuantity() < ci.getQuantity()) {
                    throw new ApiException(HttpStatus.CONFLICT, "Insufficient stock for " + product.getName() + " (" + variant.getName() + ")");
                }
                variant.setStockQuantity(variant.getStockQuantity() - ci.getQuantity());
                variantRepository.save(variant);
            }

            if (product.getStockQuantity() < ci.getQuantity()) {
                throw new ApiException(HttpStatus.CONFLICT, "Insufficient stock for " + product.getName());
            }
            product.setStockQuantity(product.getStockQuantity() - ci.getQuantity());
            productRepository.save(product);

            BigDecimal unitPrice = product.getPrice().add(variant != null ? variant.getPriceDelta() : BigDecimal.ZERO);
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(ci.getQuantity()));

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProduct(product);
            oi.setVariantId(variant != null ? variant.getId() : null);
            oi.setProductName(product.getName());
            oi.setVariantName(variant != null ? variant.getName() : null);
            oi.setUnitPrice(unitPrice);
            oi.setQuantity(ci.getQuantity());
            oi.setLineTotal(lineTotal);
            order.getItems().add(oi);

            subtotal = subtotal.add(lineTotal);
        }

        BigDecimal threshold = cartService.getFreeShippingThreshold();
        BigDecimal shippingFee = subtotal.compareTo(threshold) >= 0 ? BigDecimal.ZERO : cartService.getShippingFeeSetting();

        BigDecimal discount = BigDecimal.ZERO;
        Coupon appliedCoupon = null;
        if (req.couponCode() != null && !req.couponCode().isBlank()) {
            CouponValidationResponse cv = validateCoupon(req.couponCode(), subtotal);
            if (!cv.valid()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, cv.message());
            }
            discount = cv.discountAmount();
            appliedCoupon = couponRepository.findByCodeIgnoreCase(req.couponCode().trim()).orElse(null);
            order.setCouponCode(cv.code());
        }

        BigDecimal total = subtotal.add(shippingFee).subtract(discount).max(BigDecimal.ZERO);
        order.setSubtotal(subtotal);
        order.setShippingFee(shippingFee);
        order.setDiscountAmount(discount);
        order.setTotalAmount(total);

        order = orderRepository.save(order);

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setMethod(paymentMethod);
        payment.setStatus(paymentMethod == Order.PaymentMethod.COD
                ? Payment.PaymentStatus.PENDING
                : Payment.PaymentStatus.AWAITING_INTEGRATION);
        payment.setAmount(total);
        paymentRepository.save(payment);

        if (appliedCoupon != null) {
            appliedCoupon.setUsedCount(appliedCoupon.getUsedCount() + 1);
            couponRepository.save(appliedCoupon);

            CouponRedemption cr = new CouponRedemption();
            cr.setCoupon(appliedCoupon);
            cr.setOrder(order);
            cr.setUserId(user != null ? user.getId() : null);
            cr.setDiscountApplied(discount);
            couponRedemptionRepository.save(cr);
        }

        cart.getItems().clear();
        cartRepository.save(cart);

        return toDto(order);
    }

    @Transactional(readOnly = true)
    public CouponValidationResponse validateCoupon(String code, BigDecimal subtotal) {
        if (code == null || code.isBlank()) {
            return new CouponValidationResponse(false, null, null, BigDecimal.ZERO, "Enter a coupon code");
        }
        var opt = couponRepository.findByCodeIgnoreCase(code.trim());
        if (opt.isEmpty()) {
            return new CouponValidationResponse(false, code.trim(), null, BigDecimal.ZERO, "Coupon code not found");
        }
        Coupon c = opt.get();
        if (!c.isActive()) {
            return new CouponValidationResponse(false, c.getCode(), c.getDescription(), BigDecimal.ZERO, "This coupon is no longer active");
        }
        if (c.getExpiresAt() != null && c.getExpiresAt().isBefore(java.time.Instant.now())) {
            return new CouponValidationResponse(false, c.getCode(), c.getDescription(), BigDecimal.ZERO, "This coupon has expired");
        }
        if (c.getUsageLimit() != null && c.getUsedCount() >= c.getUsageLimit()) {
            return new CouponValidationResponse(false, c.getCode(), c.getDescription(), BigDecimal.ZERO, "Coupon usage limit reached");
        }
        if (subtotal.compareTo(c.getMinOrderAmount()) < 0) {
            return new CouponValidationResponse(false, c.getCode(), c.getDescription(), BigDecimal.ZERO,
                    "Minimum order amount is Rs. " + c.getMinOrderAmount().toPlainString());
        }

        BigDecimal discount;
        if (c.getDiscountType() == Coupon.DiscountType.PERCENTAGE) {
            discount = subtotal.multiply(c.getDiscountValue()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            if (c.getMaxDiscountAmount() != null && discount.compareTo(c.getMaxDiscountAmount()) > 0) {
                discount = c.getMaxDiscountAmount();
            }
        } else {
            discount = c.getDiscountValue().min(subtotal);
        }

        return new CouponValidationResponse(true, c.getCode(), c.getDescription(), discount, "Coupon applied");
    }

    @Transactional(readOnly = true)
    public List<OrderDto> getMyOrders(String userEmail) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public OrderDto getMyOrderById(String userEmail, Long orderId) {
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
        Order order = orderRepository.findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        return toDto(order);
    }

    @Transactional(readOnly = true)
    public OrderTrackDto trackOrder(String orderNumber, String email) {
        if (orderNumber == null || orderNumber.isBlank() || email == null || email.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Order number and email are required");
        }
        Order order = orderRepository.findByOrderNumberIgnoreCaseAndCustomerEmailIgnoreCase(
                        orderNumber.trim(), email.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No matching order found for these details"));

        return new OrderTrackDto(
                order.getOrderNumber(),
                order.getStatus().name(),
                order.getPaymentMethod().name(),
                order.getCity(),
                order.getTotalAmount(),
                order.getItems().stream().map(OrderService::toItemDto).toList(),
                order.getCreatedAt()
        );
    }

    private String generateOrderNumber() {
        String date = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String suffix = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return "PLS-" + date + "-" + suffix;
    }

    public OrderDto toDto(Order o) {
        String paymentStatus = paymentRepository.findByOrderId(o.getId())
                .map(p -> p.getStatus().name())
                .orElse("PENDING");
        return new OrderDto(
                o.getId(),
                o.getOrderNumber(),
                o.getCustomerName(),
                o.getCustomerEmail(),
                o.getCustomerPhone(),
                o.getCity(),
                o.getDeliveryAddress(),
                o.getOrderNotes(),
                o.getPaymentMethod().name(),
                paymentStatus,
                o.getStatus().name(),
                o.getSubtotal(),
                o.getShippingFee(),
                o.getDiscountAmount(),
                o.getTotalAmount(),
                o.getCouponCode(),
                o.getItems().stream().map(OrderService::toItemDto).toList(),
                o.getCreatedAt()
        );
    }

    public static OrderItemDto toItemDto(OrderItem oi) {
        return new OrderItemDto(
                oi.getId(),
                oi.getProduct() != null ? oi.getProduct().getId() : null,
                oi.getProductName(),
                oi.getVariantName(),
                oi.getUnitPrice(),
                oi.getQuantity(),
                oi.getLineTotal()
        );
    }
}

