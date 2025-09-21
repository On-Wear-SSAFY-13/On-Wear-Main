package com.busantong.onwear.api.product.domain;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.annotation.Id;

import lombok.Getter;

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
	private String description;
}

