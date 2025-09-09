package com.busantong.onwear.api.product.service;

import com.busantong.onwear.api.product.domain.Product;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@RequiredArgsConstructor
@Service
public class ProductServiceImpl implements ProductService {
    private final MongoTemplate mongoTemplate;

    @Override
    public Page<Product> getPopularProducts(String category, Pageable pageable) {
        Sort sortByRank = Sort.by(Sort.Direction.ASC, "rank");

        Pageable sortedPageable = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), sortByRank);

        Query query = new Query().with(sortedPageable);
        List<Product> products = mongoTemplate.find(query, Product.class, category);

        long count = mongoTemplate.count(query.skip(-1).limit(-1), Product.class, category);

        return PageableExecutionUtils.getPage(products, sortedPageable, () -> count);
    }

    @Override
    public Optional<Product> getProductById(String collectionName, String productId) {
        Product product = mongoTemplate.findById(productId, Product.class, collectionName);
        return Optional.ofNullable(product);
    }
}
