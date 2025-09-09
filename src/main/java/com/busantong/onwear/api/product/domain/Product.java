package com.busantong.onwear.api.product.domain;


import lombok.Getter;
import org.springframework.data.annotation.Id;

import java.time.LocalDateTime;
import java.util.List;

@Getter
public class Product {
    @Id
    private String _id;
    private String id;
    private int rank;
    private String name;
    private String thumbnail;
    private String brand_en;
    private String brand;
    private int price;
    private String majorCategory;
    private String subCategory;
    private List<MinorCategory> minorCategoryList;
    private List<Style> styleList;
    private String originUrl;
    private LocalDateTime crawledAt;
}

@Getter
class Style {
    private String name;
    private int percentage;
}

@Getter
class MinorCategory {
    private String name;
    private int percentage;
}