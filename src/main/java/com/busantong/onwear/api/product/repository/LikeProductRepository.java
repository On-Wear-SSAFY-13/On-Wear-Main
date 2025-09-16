package com.busantong.onwear.api.product.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.product.domain.LikeProduct;

public interface LikeProductRepository extends JpaRepository<LikeProduct, Long> {
	// 회원과 상품 id로 찜 정보 조회하는 쿼리 메서드
	Optional<LikeProduct> findByMemberAndProductId(Member member, String productId);

	// 회원의 찜 목록 조회
	List<LikeProduct> findByMember(Member member);

	// 찜 여부 확인
	boolean existsByMemberAndProductId(Member member, String productId);
}
