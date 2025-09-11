package com.busantong.onwear.api.product.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.product.domain.LikeProduct;

public interface LikeProductRepository extends JpaRepository<LikeProduct, Long> {
	// 회원과 상품 id로 찜 정보 조회하는 쿼리 메서드
	Optional<LikeProduct> findByMemberAndProductId(Member member, String productId);
}
