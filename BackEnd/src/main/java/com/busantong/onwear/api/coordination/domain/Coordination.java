package com.busantong.onwear.api.coordination.domain;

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
public class Coordination {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "member_id")
	private Member member;

	private String upperId;

	private String lowerId;

	@Column(length = 1024)
	private String upperImageUrl;

	@Column(length = 1024)
	private String lowerImageUrl;

	@Builder
	public Coordination(Member member, String upperId, String lowerId, String upperImageUrl, String lowerImageUrl) {
		this.member = member;
		this.upperId = upperId;
		this.lowerId = lowerId;
		this.upperImageUrl = upperImageUrl;
		this.lowerImageUrl = lowerImageUrl;
	}
}
