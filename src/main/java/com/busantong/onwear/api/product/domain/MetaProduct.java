package com.busantong.onwear.api.product.domain;

import lombok.Getter;
import org.springframework.data.annotation.Id;

@Getter
public class MetaProduct {
    @Id
    private String _id;
    private String id;
    private String majorCategory;
    private String subCategory;
}