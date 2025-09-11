package com.busantong.onwear.api.product.service;

import com.busantong.onwear.api.product.dto.ProductDetailResponseDto;
import com.busantong.onwear.api.product.dto.ProductPopularResponseDto;

public interface ProductService {
	ProductPopularResponseDto getProductPopularResponseDto(String category, int page, int size);

	ProductDetailResponseDto getProductDetailResponseDto(String productId);
}
