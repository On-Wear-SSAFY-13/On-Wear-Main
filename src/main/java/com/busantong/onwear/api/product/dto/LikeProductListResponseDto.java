package com.busantong.onwear.api.product.dto;

import com.busantong.onwear.api.product.domain.LikeProduct;

public record LikeProductListResponseDto(
	String productId,
	String productImageUrl,
	String productCategory
) {
	public static LikeProductListResponseDto from(LikeProduct likeProduct) {
		return new LikeProductListResponseDto(
			likeProduct.getProductId(),
			likeProduct.getProductImageUrl(),
			likeProduct.getProductCategory()
		);
	}
}
