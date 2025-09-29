package com.busantong.onwear.api.product.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.busantong.onwear.api.product.domain.Product;
import com.busantong.onwear.api.product.dto.LikeProductListResponseDto;
import com.busantong.onwear.api.product.dto.ProductDetailResponseDto;
import com.busantong.onwear.api.product.dto.ProductPopularResponseDto;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

public interface ProductService {
	ProductPopularResponseDto getProductPopularResponseDto(String category, int page, int size);

	ProductDetailResponseDto getProductDetailResponseDto(CustomUserDetails userDetails, String productId);

	// 찜하기 기능
	void likeProduct(CustomUserDetails userDetails, String productId);

	// 찜 목록 조회
	List<LikeProductListResponseDto> getLikeProducts(CustomUserDetails userDetails);

	// 상품 id로 상품 정보 조회 (코디 생성 시 사용)
	Product findProductById(String productId);

	// 상품 검색
	Page<ProductDetailResponseDto> searchProducts(CustomUserDetails userDetails, String keyword, Pageable pageable);

	// description 조회
	String getProductDescription(String productId);

}
