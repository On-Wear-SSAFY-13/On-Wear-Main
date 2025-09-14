package com.busantong.onwear.api.mannequin.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.busantong.onwear.api.mannequin.domain.Mannequin;
import com.busantong.onwear.api.mannequin.dto.MannequinDefaultResponseDto;
import com.busantong.onwear.api.mannequin.dto.MannequinResponseDto;
import com.busantong.onwear.api.mannequin.dto.MannequinUpdateResponseDto;
import com.busantong.onwear.api.mannequin.repository.MannequinRepository;
import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.response.BaseResponseStatus;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;
import com.busantong.onwear.global.support.S3Uploader;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class MannequinServiceImpl implements MannequinService {

	private static final String DEFAULT_MANNEQUIN_IMAGE_URL = "https://myssafy.s3.us-east-1.amazonaws.com/mannequin/default_mannequin.png";
	private static final int DEFAULT_MANNEQUIN_COUNT = 4;

	private final MannequinRepository mannequinRepository;
	private final S3Uploader s3Uploader;

	// default 마네킹 이미지 생성
	@Override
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

	// 마네킹 조회
	@Override
	@Transactional(readOnly = true)
	public List<MannequinResponseDto> getMannequins(CustomUserDetails userDetails) {
		if (userDetails == null) {
			throw new BaseException(BaseResponseStatus.NEED_LOGIN);
		}
		Member member = userDetails.getMember();

		List<Mannequin> mannequins = mannequinRepository.findByMember(member);
		return mannequins.stream()
			.map(MannequinResponseDto::from)
			.toList();
	}

	// 마네킹 업데이트
	@Override
	public MannequinUpdateResponseDto updateMannequinImage(CustomUserDetails userDetails, Long mannequinId,
		MultipartFile newMannequinImage) {

		if (userDetails == null) {
			throw new BaseException(BaseResponseStatus.NEED_LOGIN);
		}
		Member member = userDetails.getMember();

		// 마네킹 조회
		Mannequin mannequin = mannequinRepository.findById(mannequinId)
			.orElseThrow(() -> new BaseException(BaseResponseStatus.MANNEQUIN_NOT_FOUND));

		// 본인 마네킹인지 확인
		if (!mannequin.getMember().getId().equals(member.getId())) {
			throw new BaseException(BaseResponseStatus.NOT_OWNER_MANNEQUIN);
		}

		// 기존 이미지 url
		String oldImageUrl = mannequin.getMannequinImageUrl();

		// s3에 새 이미지 업로드
		String newImageUrl = s3Uploader.upload("mannequin", newMannequinImage);

		// 마네킹 엔티티 이미지 url 업데이트
		mannequin.updateImage(newImageUrl);

		// default 이미지 아니면 s3에서 삭제
		if (oldImageUrl != null && !oldImageUrl.equals(DEFAULT_MANNEQUIN_IMAGE_URL)) {
			s3Uploader.delete(oldImageUrl);
		}

		// 변경된 정보를 dto로 변환해서 반환
		return MannequinUpdateResponseDto.from(mannequin);
	}

	@Override
	public MannequinDefaultResponseDto toDefaultMannequinImage(CustomUserDetails userDetails, Long mannequinId) {

		// 로그인 확인
		if (userDetails == null) {
			throw new BaseException(BaseResponseStatus.NEED_LOGIN);
		}
		Member member = userDetails.getMember();

		// 마네킹 조회
		Mannequin mannequin = mannequinRepository.findById(mannequinId)
			.orElseThrow(() -> new BaseException(BaseResponseStatus.MANNEQUIN_NOT_FOUND));

		// 본인 마네킹인지 확인
		if (!mannequin.getMember().getId().equals(member.getId())) {
			throw new BaseException(BaseResponseStatus.NOT_OWNER_MANNEQUIN);
		}

		String oldImageUrl = mannequin.getMannequinImageUrl();

		// 기본 마네킹인지 확인
		if (oldImageUrl.equals(DEFAULT_MANNEQUIN_IMAGE_URL)) {
			throw new BaseException(BaseResponseStatus.ALREADY_DEFAULT_IMAGE);
		}

		// 마네킹 이미지를 기본 URL로 변경
		mannequin.updateImage(DEFAULT_MANNEQUIN_IMAGE_URL);

		// 기존 S3 이미지 삭제
		s3Uploader.delete(oldImageUrl);

		return MannequinDefaultResponseDto.from(mannequin);

	}
}
