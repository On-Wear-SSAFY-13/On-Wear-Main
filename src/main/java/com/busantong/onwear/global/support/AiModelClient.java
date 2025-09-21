package com.busantong.onwear.global.support;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import com.busantong.onwear.api.tryon.dto.AiTryOnRequestDto;
import com.busantong.onwear.api.tryon.dto.AiTryOnResponseDto;
import com.busantong.onwear.api.tryon.dto.AiVersionResponseDto;
import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.response.BaseResponseStatus;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
@RequiredArgsConstructor
public class AiModelClient {

	private final RestTemplate restTemplate;

	@Value("${ai.model.server.url}")
	private String aiServerUrl;

	// AI 모델 서버에 시착 이미지 생성 요청
	public String generateTryOnImage(String mannequinImageUrl, String upperImageUrl, String lowerImageUrl,
		String upperDescription, String lowerDescription) {

		// AI 서버로 요청 시 보낼 dto
		AiTryOnRequestDto requestDto = new AiTryOnRequestDto(mannequinImageUrl, upperImageUrl, lowerImageUrl,
			upperDescription, lowerDescription);

		try {
			AiTryOnResponseDto responseDto = restTemplate.postForObject(aiServerUrl + "/infer-by-url", requestDto,
				AiTryOnResponseDto.class);

			if (responseDto == null || responseDto.unionImageUrl() == null) {
				log.error("AI 서버 응답이 없거나 이미지가 없습니다.");
				throw new BaseException(BaseResponseStatus.SERVER_ERROR);
			}

			log.info("AI 서버로부터 생성된 이미지 Url: {}", responseDto.unionImageUrl());
			return responseDto.unionImageUrl();
		} catch (Exception e) {
			throw new BaseException(BaseResponseStatus.SERVER_ERROR);
		}
	}

	public Long getVersion() {
		try {
			String url = aiServerUrl + "/version";
			AiVersionResponseDto response =
				restTemplate.getForObject(url, AiVersionResponseDto.class);

			if (response == null || response.version() == null) {
				throw new BaseException(BaseResponseStatus.SERVER_ERROR);
			}

			return response.version();
		} catch (Exception e) {
			log.error("AI 서버 버전 조회 실패", e);
			throw new BaseException(BaseResponseStatus.SERVER_ERROR);
		}
	}

}