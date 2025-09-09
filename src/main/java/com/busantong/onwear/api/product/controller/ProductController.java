package com.busantong.onwear.api.product.controller;

import com.busantong.onwear.api.product.domain.Product;
import com.busantong.onwear.api.product.dto.ProductPopularResponseDto;
import com.busantong.onwear.api.product.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RequestMapping("/products")
@Tag(name = "Product", description = "상품 관련 API")
@RequiredArgsConstructor
@RestController
public class ProductController {
    private final ProductService productService;

    @Operation(summary = "인기 상품 조회", description = "카테고리별 인기 상품을 조회합니다.")
    @GetMapping("/popular")
    public ResponseEntity<ProductPopularResponseDto> getPopularProducts(
            @RequestParam(required = false, defaultValue = "lower_cotton") String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        if (page < 0 || size <= 0) {
            throw new IllegalArgumentException("Page and Size must be greater than 0");
        }

        Pageable pageable = PageRequest.of(page, size);

        Page<Product> productPage = productService.getPopularProducts(category, pageable);

        ProductPopularResponseDto responseDto = new ProductPopularResponseDto(productPage);
        return ResponseEntity.ok(responseDto);
    }
}
