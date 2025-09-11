package com.busantong.onwear.api.product.dto;


import com.busantong.onwear.api.product.domain.Product;
import lombok.Getter;

import java.util.List;

@Getter
public class ProductDetailResponseDto {
    private final String productId;
    private final String productImageUrl;
    private final String productBrand;
    private final String productName;
    private final int productPrice;
    private final String productUrl;
    private final List<String> styleList;

    public ProductDetailResponseDto(Product product) {
        this.productId = product.getId();
        this.productImageUrl = product.getThumbnail();
        this.productBrand = product.getBrand();
        this.productName = product.getName();
        this.productPrice = product.getPrice();
        this.productUrl = product.getOriginUrl();
        this.styleList = product.getStyleList().stream()
                .map(style -> '#' + style.getName())
                .toList();
    }
}
