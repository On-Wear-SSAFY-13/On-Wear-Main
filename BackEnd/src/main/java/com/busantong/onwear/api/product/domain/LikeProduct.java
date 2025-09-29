package com.busantong.onwear.api.product.domain;

import com.busantong.onwear.api.member.domain.Member;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@Table(name = "like_product")
// JPA는 기본 생성자가 필요하지만, 불완전한 객체 생성 방지 Protected
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LikeProduct {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "member_id", nullable = false)
	private Member member;

	@Column(nullable = false)
	private String productId;

	@Column(nullable = false, length = 1024)
	private String productImageUrl;

	@Column(nullable = false)
	private String productCategory;

	@Builder
	public LikeProduct(Member member, String productId, String productImageUrl, String productCategory) {
		this.member = member;
		this.productId = productId;
		this.productImageUrl = productImageUrl;
		this.productCategory = productCategory;
	}
}
