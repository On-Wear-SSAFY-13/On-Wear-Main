package com.busantong.onwear.api.product.controller;

import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.busantong.onwear.api.product.dto.ProductDetailResponseDto;
import com.busantong.onwear.api.product.dto.ProductPopularResponseDto;
import com.busantong.onwear.api.product.service.ProductService;
import com.busantong.onwear.global.response.BaseResponse;
import com.busantong.onwear.global.response.BaseResponseStatus;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RequestMapping("/products")
@Tag(name = "Product", description = "상품 관련 API")
@RequiredArgsConstructor
@RestController
public class ProductController {
	private final ProductService productService;

	@Operation(summary = "인기 상품 조회", description = "카테고리별 인기 상품을 조회합니다.")
	@GetMapping("/rank")
	public BaseResponse<ProductPopularResponseDto> getPopularProducts(
		@RequestParam(required = false, defaultValue = "lower/cotton") String category,
		@RequestParam(defaultValue = "0") int page,
		@RequestParam(defaultValue = "10") int size
	) {
		ProductPopularResponseDto responseDto = productService.getProductPopularResponseDto(category, page, size);
		return new BaseResponse<>(responseDto);
	}

	@Operation(summary = "상품 상세 조회", description = "상품 ID로 상품의 상세 정보를 조회합니다.")
	@GetMapping("/detail/{productId}")
	public BaseResponse<ProductDetailResponseDto> getProductDetail(
		@AuthenticationPrincipal CustomUserDetails userDetails,
		@PathVariable String productId
	) {
		ProductDetailResponseDto responseDto = productService.getProductDetailResponseDto(userDetails, productId);
		return new BaseResponse<>(responseDto);
	}

	@Operation(summary = "상품 찜하기/찜취소", description = "상품 ID로 상품을 찜하거나 취소합니다.")
	@PostMapping("/likes/{productId}")
	public BaseResponse<Void> likeProduct(
		@AuthenticationPrincipal CustomUserDetails userDetails,
		@PathVariable String productId
	) {
		productService.likeProduct(userDetails, productId);
		return new BaseResponse<>(BaseResponseStatus.SUCCESS);
	}

	@Operation(summary = "상품 검색", description = "키워드로 상품을 검색합니다.")
	@GetMapping("/search")
	public BaseResponse<Page<ProductDetailResponseDto>> searchProducts(
		@AuthenticationPrincipal CustomUserDetails userDetails,
		@RequestParam String keyword,
		@ParameterObject @PageableDefault(size = 20, sort = "rank", direction = Sort.Direction.DESC) Pageable pageable
	) {
		Page<ProductDetailResponseDto> responseDtoPage = productService.searchProducts(userDetails, keyword, pageable);
		return new BaseResponse<>(responseDtoPage);
	}
}
