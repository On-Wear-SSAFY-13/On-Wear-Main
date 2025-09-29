package com.busantong.onwear.api.product.repository;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.product.domain.LikeProduct;

import io.lettuce.core.dynamic.annotation.Param;

public interface LikeProductRepository extends JpaRepository<LikeProduct, Long> {
	// 회원과 상품 id로 찜 정보 조회하는 쿼리 메서드
	Optional<LikeProduct> findByMemberAndProductId(Member member, String productId);

	// 회원의 찜 목록 조회
	List<LikeProduct> findByMember(Member member);

	// 찜 여부 확인
	boolean existsByMemberAndProductId(Member member, String productId);

	// 회원이 특정 상품들(productIds) 중 찜한 상품 id 목록을 한 번에 조회
	@Query("select lp.productId "
		+ "from LikeProduct lp " +
		"where lp.member = :member and lp.productId in :productIds")
	Set<String> findLikedProductIdsByMemberAndProductIds(
		@Param("member") Member member,
		@Param("productIds") List<String> productIds
	);
}
