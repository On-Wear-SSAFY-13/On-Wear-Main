package com.busantong.onwear.api.product.service;

import com.busantong.onwear.api.product.domain.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

public interface ProductService {
    Page<Product> getPopularProducts(String category, Pageable pageable);

    Optional<Product> getProductById(String collectionName, String productId);
}
