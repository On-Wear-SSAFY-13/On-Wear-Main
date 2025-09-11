package com.busantong.onwear.api.product.service;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.busantong.onwear.api.product.domain.MetaProduct;
import com.busantong.onwear.api.product.domain.Product;
import com.busantong.onwear.api.product.dto.ProductDetailResponseDto;
import com.busantong.onwear.api.product.dto.ProductPopularResponseDto;

public interface ProductService {
	Page<Product> getPopularProducts(String category, Pageable pageable);

	ProductPopularResponseDto getProductPopularResponseDto(String category, int page, int size);

	Optional<MetaProduct> getMetaProductById(String productId);

	ProductDetailResponseDto getProductDetailById(String category, String productId);

	ProductDetailResponseDto getProductDetailResponseDto(String productId);
}
