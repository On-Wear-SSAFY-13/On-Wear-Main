package com.busantong.onwear.global.support;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import com.busantong.onwear.api.tryon.dto.AiTryOnRequestDto;
import com.busantong.onwear.api.tryon.dto.AiTryOnResponseDto;
import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.response.BaseResponseStatus;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

// todo: AI 모델 서버에 시착 이미지 생성 요청 (임시 구현)
@Component
@Slf4j
@RequiredArgsConstructor
public class AiModelClient {

	private final RestTemplate restTemplate;

	@Value("${ai.model.server.url}")
	private String aiServerUrl;

	// AI 모델 서버에 시착 이미지 생성 요청
	public String generateTryOnImage(String mannequinImageUrl, String upperImageUrl, String lowerImageUrl) {

		// AI 서버로 요청 시 보낼 dto
		AiTryOnRequestDto requestDto = AiTryOnRequestDto.builder()
			.mannequinImageUrl(mannequinImageUrl)
			.upperImageUrl(upperImageUrl)
			.lowerImageUrl(lowerImageUrl)
			.build();

		try {
			AiTryOnResponseDto responseDto = restTemplate.postForObject(aiServerUrl, requestDto,
				AiTryOnResponseDto.class);

			if (responseDto == null || responseDto.getUnionImageUrl() == null) {
				log.error("AI 서버 응답이 없거나 이미지가 없습니다.");
				throw new BaseException(BaseResponseStatus.SERVER_ERROR);
			}

			log.info("AI 서버로부터 생성된 이미지 Url: {}", responseDto.getUnionImageUrl());
			return responseDto.getUnionImageUrl();
		} catch (Exception e) {
			throw new BaseException(BaseResponseStatus.SERVER_ERROR);
		}
	}
}