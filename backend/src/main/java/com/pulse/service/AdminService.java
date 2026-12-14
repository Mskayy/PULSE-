package com.pulse.service;

import com.pulse.dto.AdminDtos.*;
import com.pulse.dto.OrderDtos.OrderDto;
import com.pulse.dto.ProductDtos.*;
import com.pulse.entity.*;
import com.pulse.exception.ApiException;
import com.pulse.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;

@Service
public class AdminService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final CategoryRepository categoryRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final CouponRepository couponRepository;
    private final ReviewRepository reviewRepository;
    private final BannerRepository bannerRepository;
    private final ContactMessageRepository contactMessageRepository;
    private final NewsletterSubscriberRepository subscriberRepository;
    private final FaqRepository faqRepository;
    private final PolicyRepository policyRepository;
    private final StoreSettingRepository storeSettingRepository;
    private final OrderService orderService;
    private final Path uploadDir;

    public AdminService(
            ProductRepository productRepository,
            ProductVariantRepository variantRepository,
            CategoryRepository categoryRepository,
            OrderRepository orderRepository,
            UserRepository userRepository,
            CouponRepository couponRepository,
            ReviewRepository reviewRepository,
            BannerRepository bannerRepository,
            ContactMessageRepository contactMessageRepository,
            NewsletterSubscriberRepository subscriberRepository,
            FaqRepository faqRepository,
            PolicyRepository policyRepository,
            StoreSettingRepository storeSettingRepository,
            OrderService orderService,
            @Value("${pulse.upload.dir:./uploads}") String uploadDir) {
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.categoryRepository = categoryRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.couponRepository = couponRepository;
        this.reviewRepository = reviewRepository;
        this.bannerRepository = bannerRepository;
        this.contactMessageRepository = contactMessageRepository;
        this.subscriberRepository = subscriberRepository;
        this.faqRepository = faqRepository;
        this.policyRepository = policyRepository;
        this.storeSettingRepository = storeSettingRepository;
        this.orderService = orderService;
        this.uploadDir = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @Transactional(readOnly = true)
    public DashboardStats getDashboard() {
        BigDecimal totalSales = orderRepository.sumTotalRevenue();
        long totalOrders = orderRepository.count();
        long totalProducts = productRepository.countByActiveTrue();
        long totalCustomers = userRepository.countByRole(User.Role.CUSTOMER);
        List<ProductDto> lowStock = productRepository.findByStockQuantityLessThanEqualAndActiveTrueOrderByStockQuantityAsc(5)
                .stream().map(ProductService::toDto).toList();
        List<OrderDto> recentOrders = orderRepository.findTop5ByOrderByCreatedAtDesc()
                .stream().map(orderService::toDto).toList();
        return new DashboardStats(totalSales, totalOrders, totalProducts, totalCustomers, lowStock, recentOrders);
    }

    // --- PRODUCTS ---
    @Transactional(readOnly = true)
    public List<ProductDto> getAllProducts() {
        return productRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream().map(ProductService::toDto).toList();
    }

    @Transactional
    public ProductDto createProduct(AdminProductRequest req) {
        if (productRepository.existsBySlug(req.slug().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Product slug already exists");
        }
        if (productRepository.existsBySku(req.sku().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Product SKU already exists");
        }
        Product p = new Product();
        applyProduct(p, req);
        return ProductService.toDto(productRepository.save(p));
    }

    @Transactional
    public ProductDto updateProduct(Long id, AdminProductRequest req) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        applyProduct(p, req);
        return ProductService.toDto(productRepository.save(p));
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        productRepository.delete(p);
    }

    public String uploadImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Image file is required");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only JPEG, PNG, and WEBP images are allowed");
        }
        String ext = switch (contentType.toLowerCase()) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> ".jpg";
        };
        try {
            Files.createDirectories(uploadDir);
            String filename = "pulse-" + UUID.randomUUID() + ext;
            Path target = uploadDir.resolve(filename).normalize();
            if (!target.startsWith(uploadDir)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid file path");
            }
            file.transferTo(target);
            return "/uploads/" + filename;
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to save uploaded image");
        }
    }

    private void applyProduct(Product p, AdminProductRequest req) {
        Category cat = null;
        if (req.categoryId() != null) {
            cat = categoryRepository.findById(req.categoryId())
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Category not found"));
        }
        p.setCategory(cat);
        p.setName(req.name().trim());
        p.setSlug(req.slug().trim().toLowerCase());
        p.setTagline(req.tagline() != null ? req.tagline().trim() : null);
        p.setShortDescription(req.shortDescription() != null ? req.shortDescription().trim() : null);
        p.setDescription(req.description().trim());
        p.setPrice(req.price());
        p.setCompareAtPrice(req.compareAtPrice());
        p.setStockQuantity(req.stockQuantity());
        p.setSku(req.sku().trim().toUpperCase());
        p.setFeatured(req.featured());
        p.setActive(req.active());

        if (req.images() != null) {
            p.getImages().clear();
            for (ProductImageInput img : req.images()) {
                ProductImage pi = new ProductImage();
                pi.setProduct(p);
                pi.setImageUrl(img.imageUrl().trim());
                pi.setAltText(img.altText() != null && !img.altText().isBlank() ? img.altText().trim() : p.getName());
                pi.setPrimary(img.isPrimary());
                pi.setDisplayOrder(img.displayOrder());
                p.getImages().add(pi);
            }
        }
        if (req.variants() != null) {
            p.getVariants().clear();
            for (ProductVariantInput v : req.variants()) {
                ProductVariant pv = new ProductVariant();
                pv.setProduct(p);
                pv.setName(v.name().trim());
                pv.setColorHex(v.colorHex());
                pv.setSkuSuffix(v.skuSuffix());
                pv.setPriceDelta(v.priceDelta() != null ? v.priceDelta() : BigDecimal.ZERO);
                pv.setStockQuantity(v.stockQuantity());
                pv.setActive(v.active());
                p.getVariants().add(pv);
            }
        }
        if (req.specs() != null) {
            p.getSpecs().clear();
            for (ProductSpecInput s : req.specs()) {
                ProductSpec ps = new ProductSpec();
                ps.setProduct(p);
                ps.setSpecLabel(s.specLabel().trim());
                ps.setSpecValue(s.specValue().trim());
                ps.setDisplayOrder(s.displayOrder());
                p.getSpecs().add(ps);
            }
        }
    }

    // --- CATEGORIES ---
    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findAllByOrderByDisplayOrderAscNameAsc().stream()
                .map(c -> new CategoryDto(c.getId(), c.getName(), c.getSlug(), c.getDescription(), c.getDisplayOrder(), c.isActive()))
                .toList();
    }

    @Transactional
    public CategoryDto saveCategory(Long id, AdminCategoryRequest req) {
        Category c = id == null ? new Category() : categoryRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Category not found"));
        c.setName(req.name().trim());
        c.setSlug(req.slug().trim().toLowerCase());
        c.setDescription(req.description());
        c.setDisplayOrder(req.displayOrder());
        c.setActive(req.active());
        c = categoryRepository.save(c);
        return new CategoryDto(c.getId(), c.getName(), c.getSlug(), c.getDescription(), c.getDisplayOrder(), c.isActive());
    }

    @Transactional
    public void deleteCategory(Long id) {
        categoryRepository.deleteById(id);
    }

    // --- ORDERS ---
    @Transactional(readOnly = true)
    public Page<OrderDto> getOrders(String search, int page, int size) {
        var pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)), Sort.by(Sort.Direction.DESC, "createdAt"));
        if (search != null && !search.isBlank()) {
            String q = search.trim();
            return orderRepository
                    .findByOrderNumberContainingIgnoreCaseOrCustomerNameContainingIgnoreCaseOrCustomerEmailContainingIgnoreCase(q, q, q, pageable)
                    .map(orderService::toDto);
        }
        return orderRepository.findAll(pageable).map(orderService::toDto);
    }

    @Transactional
    public OrderDto updateOrderStatus(Long orderId, String statusStr) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));

        Order.OrderStatus nextStatus;
        try {
            nextStatus = Order.OrderStatus.valueOf(statusStr.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid order status");
        }

        Order.OrderStatus currentStatus = order.getStatus();
        if (currentStatus == nextStatus) {
            return orderService.toDto(order);
        }
        if (currentStatus == Order.OrderStatus.CANCELLED && nextStatus != Order.OrderStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cancelled orders cannot be reopened");
        }

        if (nextStatus == Order.OrderStatus.CANCELLED && currentStatus != Order.OrderStatus.CANCELLED) {
            // Restore inventory safely
            for (OrderItem oi : order.getItems()) {
                if (oi.getProduct() != null) {
                    Product p = productRepository.findById(oi.getProduct().getId()).orElse(null);
                    if (p != null) {
                        p.setStockQuantity(p.getStockQuantity() + oi.getQuantity());
                        productRepository.save(p);
                    }
                }
                if (oi.getVariantId() != null) {
                    variantRepository.findById(oi.getVariantId()).ifPresent(v -> {
                        v.setStockQuantity(v.getStockQuantity() + oi.getQuantity());
                        variantRepository.save(v);
                    });
                }
            }
        }

        order.setStatus(nextStatus);
        return orderService.toDto(orderRepository.save(order));
    }

    // --- CUSTOMERS ---
    @Transactional(readOnly = true)
    public Page<AdminCustomerDto> getCustomers(String search, int page, int size) {
        var pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)), Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<User> users = (search != null && !search.isBlank())
                ? userRepository.findByRoleAndFullNameContainingIgnoreCaseOrRoleAndEmailContainingIgnoreCase(
                User.Role.CUSTOMER, search.trim(), User.Role.CUSTOMER, search.trim(), pageable)
                : userRepository.findByRole(User.Role.CUSTOMER, pageable);

        return users.map(u -> {
            List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(u.getId());
            BigDecimal spent = orders.stream()
                    .filter(o -> o.getStatus() != Order.OrderStatus.CANCELLED)
                    .map(Order::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            return new AdminCustomerDto(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(),
                    u.isActive(), orders.size(), spent, u.getCreatedAt());
        });
    }

    @Transactional(readOnly = true)
    public List<OrderDto> getCustomerOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(orderService::toDto).toList();
    }

    // --- COUPONS ---
    public List<Coupon> getCoupons() {
        return couponRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    @Transactional
    public Coupon saveCoupon(Long id, AdminCouponRequest req) {
        Coupon c = id == null ? new Coupon() : couponRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Coupon not found"));
        c.setCode(req.code().trim().toUpperCase());
        c.setDescription(req.description());
        c.setDiscountType(Coupon.DiscountType.valueOf(req.discountType().trim().toUpperCase()));
        c.setDiscountValue(req.discountValue());
        c.setMinOrderAmount(req.minOrderAmount() != null ? req.minOrderAmount() : BigDecimal.ZERO);
        c.setMaxDiscountAmount(req.maxDiscountAmount());
        c.setUsageLimit(req.usageLimit());
        c.setActive(req.active());
        c.setExpiresAt(req.expiresAt());
        return couponRepository.save(c);
    }

    @Transactional
    public void deleteCoupon(Long id) {
        couponRepository.deleteById(id);
    }

    // --- REVIEWS ---
    public List<ReviewDto> getAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(ProductService::toReviewDto).toList();
    }

    @Transactional
    public ReviewDto toggleReviewApproval(Long id, boolean approved) {
        Review r = reviewRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Review not found"));
        r.setApproved(approved);
        return ProductService.toReviewDto(reviewRepository.save(r));
    }

    @Transactional
    public void deleteReview(Long id) {
        reviewRepository.deleteById(id);
    }

    // --- BANNERS ---
    public List<Banner> getAllBanners() {
        return bannerRepository.findAllByOrderByIdDesc();
    }

    @Transactional
    public Banner saveBanner(Long id, AdminBannerRequest req) {
        Banner b = id == null ? new Banner() : bannerRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Banner not found"));
        b.setPlacement(Banner.Placement.valueOf(req.placement().trim().toUpperCase()));
        b.setTitle(req.title().trim());
        b.setSubtitle(req.subtitle());
        b.setCtaLabel(req.ctaLabel());
        b.setCtaLink(req.ctaLink());
        b.setActive(req.active());
        return bannerRepository.save(b);
    }

    @Transactional
    public void deleteBanner(Long id) {
        bannerRepository.deleteById(id);
    }

    // --- MESSAGES & SUBSCRIBERS ---
    public List<ContactMessage> getMessages() {
        return contactMessageRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public ContactMessage updateMessageStatus(Long id, String status) {
        ContactMessage msg = contactMessageRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Message not found"));
        msg.setStatus(ContactMessage.Status.valueOf(status.trim().toUpperCase()));
        return contactMessageRepository.save(msg);
    }

    public List<NewsletterSubscriber> getSubscribers() {
        return subscriberRepository.findAll(Sort.by(Sort.Direction.DESC, "subscribedAt"));
    }

    // --- FAQS, POLICIES, SETTINGS ---
    public List<Faq> getAllFaqs() {
        return faqRepository.findAllByOrderByDisplayOrderAscIdAsc();
    }

    @Transactional
    public Faq saveFaq(Long id, AdminFaqRequest req) {
        Faq f = id == null ? new Faq() : faqRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "FAQ not found"));
        f.setCategory(req.category().trim());
        f.setQuestion(req.question().trim());
        f.setAnswer(req.answer().trim());
        f.setDisplayOrder(req.displayOrder());
        f.setActive(req.active());
        return faqRepository.save(f);
    }

    @Transactional
    public void deleteFaq(Long id) {
        faqRepository.deleteById(id);
    }

    public List<Policy> getAllPolicies() {
        return policyRepository.findAll();
    }

    @Transactional
    public Policy updatePolicy(String slug, AdminPolicyRequest req) {
        Policy p = policyRepository.findBySlug(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Policy not found"));
        p.setTitle(req.title().trim());
        p.setContent(req.content().trim());
        return policyRepository.save(p);
    }

    @Transactional
    public Map<String, String> updateSettings(Map<String, String> updates) {
        for (var entry : updates.entrySet()) {
            storeSettingRepository.save(new StoreSetting(entry.getKey(), entry.getValue()));
        }
        Map<String, String> all = new HashMap<>();
        storeSettingRepository.findAll().forEach(s -> all.put(s.getSettingKey(), s.getSettingValue()));
        return all;
    }
}

