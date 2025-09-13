package com.busantong.onwear.api.product.service;

import java.util.List;

import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.product.domain.Product;
import com.busantong.onwear.api.product.dto.LikeProductListResponseDto;
import com.busantong.onwear.api.product.dto.ProductDetailResponseDto;
import com.busantong.onwear.api.product.dto.ProductPopularResponseDto;

public interface ProductService {
	ProductPopularResponseDto getProductPopularResponseDto(String category, int page, int size);

	ProductDetailResponseDto getProductDetailResponseDto(Member member, String productId);

	// 찜하기 기능
	void likeProduct(Member member, String productId);

	// 찜 목록 조회
	List<LikeProductListResponseDto> getLikeProducts(Member member);

	// 상품 id로 상품 정보 조회 (코디 생성 시 사용)
	Product findProductById(String productId);
}
