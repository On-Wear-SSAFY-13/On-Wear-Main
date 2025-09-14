package com.busantong.onwear.api.mannequin.domain;

import com.busantong.onwear.api.member.domain.Member;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Mannequin {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "member_id", nullable = false)
	private Member member;

	@Column(nullable = false)
	private String mannequinImageUrl;

	@Builder
	public Mannequin(Member member, String mannequinImageUrl) {
		this.member = member;
		this.mannequinImageUrl = mannequinImageUrl;
	}

	public void updateImage(String mannequinImageUrl) {
		this.mannequinImageUrl = mannequinImageUrl;
	}
}
