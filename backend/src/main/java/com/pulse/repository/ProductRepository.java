package com.pulse.repository;

import com.pulse.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    Optional<Product> findBySlugAndActiveTrue(String slug);
    Optional<Product> findBySlug(String slug);
    List<Product> findByFeaturedTrueAndActiveTrueOrderByCreatedAtDesc();
    List<Product> findByStockQuantityLessThanEqualAndActiveTrueOrderByStockQuantityAsc(int threshold);
    boolean existsBySlug(String slug);
    boolean existsBySku(String sku);
    long countByActiveTrue();
}

