package com.busantong.onwear.api.product.dto;

import com.busantong.onwear.api.product.domain.LikeProduct;

import lombok.Builder;
import lombok.Getter;

@Getter
public class LikeProductListResponseDto {

	private String productId;
	private String productImageUrl;
	private String productCategory;

	@Builder
	public LikeProductListResponseDto(String productId, String productImageUrl, String productCategory) {
		this.productId = productId;
		this.productImageUrl = productImageUrl;
		this.productCategory = productCategory;
	}

	public static LikeProductListResponseDto from(LikeProduct likeProduct) {
		return LikeProductListResponseDto.builder()
			.productId(likeProduct.getProductId())
			.productImageUrl(likeProduct.getProductImageUrl())
			.productCategory(likeProduct.getProductCategory())
			.build();
	}
}
