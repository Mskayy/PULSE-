package com.pulse.service;

import com.pulse.dto.ProductDtos.*;
import com.pulse.entity.Product;
import com.pulse.entity.Review;
import com.pulse.entity.User;
import com.pulse.exception.ApiException;
import com.pulse.repository.CategoryRepository;
import com.pulse.repository.ProductRepository;
import com.pulse.repository.ReviewRepository;
import com.pulse.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ReviewRepository reviewRepository,
            UserRepository userRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
    }

    public Page<ProductDto> getProducts(
            String search,
            String categorySlug,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean inStockOnly,
            String sort,
            int page,
            int size) {

        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isTrue(root.get("active")));

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(root.get("tagline")), pattern),
                        cb.like(cb.lower(root.get("shortDescription")), pattern)
                ));
            }
            if (categorySlug != null && !categorySlug.isBlank()) {
                predicates.add(cb.equal(root.get("category").get("slug"), categorySlug.trim()));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }
            if (Boolean.TRUE.equals(inStockOnly)) {
                predicates.add(cb.greaterThan(root.get("stockQuantity"), 0));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sortObj = switch (sort == null ? "newest" : sort) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)), sortObj);
        return productRepository.findAll(spec, pageable).map(ProductService::toDto);
    }

    public List<ProductDto> getFeaturedProducts() {
        return productRepository.findByFeaturedTrueAndActiveTrueOrderByCreatedAtDesc()
                .stream().map(ProductService::toDto).toList();
    }

    public ProductDto getById(Long id) {
        Product p = productRepository.findById(id)
                .filter(Product::isActive)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        return toDto(p);
    }

    public ProductDto getBySlug(String slug) {
        Product p = productRepository.findBySlugAndActiveTrue(slug)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        return toDto(p);
    }

    public List<CategoryDto> getCategories() {
        return categoryRepository.findByActiveTrueOrderByDisplayOrderAscNameAsc()
                .stream()
                .map(c -> new CategoryDto(c.getId(), c.getName(), c.getSlug(), c.getDescription(), c.getDisplayOrder(), c.isActive()))
                .toList();
    }

    public List<ReviewDto> getProductReviews(Long productId) {
        return reviewRepository.findByProductIdAndApprovedTrueOrderByCreatedAtDesc(productId)
                .stream()
                .map(ProductService::toReviewDto)
                .toList();
    }

    @Transactional
    public ReviewDto addReview(Long productId, String userEmail, CreateReviewRequest req) {
        if (req.rating() < 1 || req.rating() > 5) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Rating must be between 1 and 5");
        }
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found"));
        User user = userRepository.findByEmailIgnoreCase(userEmail)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));

        Review review = new Review();
        review.setProduct(product);
        review.setUser(user);
        review.setAuthorName(user.getFullName());
        review.setRating(req.rating());
        review.setTitle(req.title().trim());
        review.setComment(req.comment().trim());
        review.setDemo(false);
        review.setApproved(true);
        return toReviewDto(reviewRepository.save(review));
    }

    public static ReviewDto toReviewDto(Review r) {
        return new ReviewDto(
                r.getId(), r.getAuthorName(), r.getRating(), r.getTitle(),
                r.getComment(), r.isDemo(), r.isApproved(), r.getCreatedAt()
        );
    }

    public static ProductDto toDto(Product p) {
        return new ProductDto(
                p.getId(),
                p.getCategory() != null ? p.getCategory().getId() : null,
                p.getCategory() != null ? p.getCategory().getName() : null,
                p.getCategory() != null ? p.getCategory().getSlug() : null,
                p.getName(),
                p.getSlug(),
                p.getTagline(),
                p.getShortDescription(),
                p.getDescription(),
                p.getPrice(),
                p.getCompareAtPrice(),
                p.getStockQuantity(),
                p.getSku(),
                p.isFeatured(),
                p.isActive(),
                p.getImages().stream().map(i -> new ProductImageDto(i.getId(), i.getImageUrl(), i.getAltText(), i.isPrimary(), i.getDisplayOrder())).toList(),
                p.getVariants().stream().map(v -> new ProductVariantDto(v.getId(), v.getName(), v.getColorHex(), v.getSkuSuffix(), v.getPriceDelta(), v.getStockQuantity(), v.isActive())).toList(),
                p.getSpecs().stream().map(s -> new ProductSpecDto(s.getId(), s.getSpecLabel(), s.getSpecValue(), s.getDisplayOrder())).toList(),
                p.getCreatedAt()
        );
    }
}

