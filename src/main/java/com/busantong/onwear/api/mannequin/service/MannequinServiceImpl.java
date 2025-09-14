package com.busantong.onwear.api.mannequin.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.busantong.onwear.api.mannequin.domain.Mannequin;
import com.busantong.onwear.api.mannequin.dto.MannequinResponseDto;
import com.busantong.onwear.api.mannequin.repository.MannequinRepository;
import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.response.BaseResponseStatus;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MannequinServiceImpl implements MannequinService {

	private static final String DEFAULT_MANNEQUIN_IMAGE_URL = "https://myssafy.s3.us-east-1.amazonaws.com/mannequin/default_mannequin.png";
	private static final int DEFAULT_MANNEQUIN_COUNT = 4;

	private final MannequinRepository mannequinRepository;

	// default 마네킹 이미지 생성
	@Override
	@Transactional
	public void createDefaultMannequins(Member member) {
		List<Mannequin> mannequins = new ArrayList<>();
		for (int i = 0; i < DEFAULT_MANNEQUIN_COUNT; i++) {
			Mannequin mannequin = Mannequin.builder()
				.member(member)
				.mannequinImageUrl(DEFAULT_MANNEQUIN_IMAGE_URL)
				.build();
			mannequins.add(mannequin);
		}
		mannequinRepository.saveAll(mannequins);
	}

	@Override
	@Transactional(readOnly = true)
	public List<MannequinResponseDto> getMannequins(Member member) {
		if (member == null) {
			throw new BaseException(BaseResponseStatus.NEED_LOGIN);
		}

		List<Mannequin> mannequins = mannequinRepository.findByMember(member);
		return mannequins.stream()
			.map(MannequinResponseDto::from)
			.toList();
	}
}
