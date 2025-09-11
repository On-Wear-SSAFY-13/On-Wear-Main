package com.busantong.onwear.api.product.dto;

import com.busantong.onwear.api.product.domain.Product;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.stream.Collectors;

@RequiredArgsConstructor
@Data
public class ProductPopularResponseDto {
    private PopularClothes popularClothes;

    public ProductPopularResponseDto(Page<Product> productPage) {
        this.popularClothes = new PopularClothes(productPage);
    }

    @Data
    private static class PopularClothes {
        private List<PopularProduct> content;
        private Pageable pageable;
        private boolean last;
        private int totalPages;
        private long totalElements;
        private int size;
        private int number;
        private boolean first;
        private int numberOfElements;
        private boolean empty;

        public PopularClothes(Page<Product> page) {
            this.content = page.getContent().stream()
                    .map(PopularProduct::new)
                    .collect(Collectors.toList());
            this.pageable = page.getPageable();
            this.last = page.isLast();
            this.totalPages = page.getTotalPages();
            this.totalElements = page.getTotalElements();
            this.size = page.getSize();
            this.number = page.getNumber();
            this.first = page.isFirst();
            this.numberOfElements = page.getNumberOfElements();
            this.empty = page.isEmpty();
        }
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    private static class PopularProduct {
        private String productId;
        private String productImageUrl;
        private String productBrand;
        private String productName;
        private int productPrice;

        public PopularProduct(Product product) {
            this.productId = product.getId();
            this.productImageUrl = product.getThumbnail();
            this.productBrand = product.getBrand();
            this.productName = product.getName();
            this.productPrice = product.getPrice();
        }
    }
}
