package com.busantong.onwear.global.support;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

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

	// todo: ai 서버 url yml에 등록하기
	@Value("${ai.model.server.url}")
	private String aiServerUrl;

	// AI 모델 서버에 시착 이미지 생성 요청
	// 각 이미지 URL에서 데이터 다운로드 받아서 multipart/form-data로 전송
	public String generateTryOnImage(String mannequinImageUrl, String upperImageUrl, String lowerImageUrl) {

		// http 요청 헤더 설정
		// multipart/form-data 형식이라고 명시해주기
		HttpHeaders headers = new HttpHeaders();
		headers.setContentType(MediaType.MULTIPART_FORM_DATA);

		// http body 생성
		MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();

		// 각 URL에서 이미지 데이터 다운로드하여 body에 담기
		addFileToBody(body, "mannequin_image", mannequinImageUrl);
		addFileToBody(body, "upper_image", upperImageUrl);
		addFileToBody(body, "lower_image", lowerImageUrl);

		// http 요청 객체 생성. 헤더와 바디 합쳐서 최종 request entity로 만들어주기
		HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

		// restTemplate를 이용해서 AI 서버에 Post 요청 전송하고 String 응답 받기
		try {
			String generatedUrl = restTemplate.postForObject(aiServerUrl, requestEntity, String.class);
			log.info("AI 서버로부터 생성된 이미지 URL: {}", generatedUrl);
			// todo: 실제 AI 서버 응답 DTO 파싱 로직 필요함
			return generatedUrl;
		} catch (Exception e) {
			log.error("AI 서버 통신 중 오류 발생", e);
			throw new BaseException(BaseResponseStatus.SERVER_ERROR);
		}
	}

	// url이 아닌 실제 파일 데이터 가져오는 메서드
	private void addFileToBody(MultiValueMap<String, Object> body, String partName, String imageUrl) {
		if (!StringUtils.hasText(imageUrl)) {
			// url 없으면 아무 것도 하지않고 종료
			return;
		}

		try {
			// url로부터 이미지 데이터 byte 배열로 다운로드
			byte[] imageData = restTemplate.getForObject(imageUrl, byte[].class);

			if (imageData != null) {
				// 파일처럼 포장하기, 다운로드한 byte 데이터를 그냥 보낼 수 없고 파일인 것처럼 포장해야함(byteArrayResource가 그 역할)
				// AI 서버가 이 파일이 어떤 파일인지 이름 알 수 있게 getFilename을 즉석으로 만들어서 파일명 지정
				ByteArrayResource resource = new ByteArrayResource(imageData) {
					// 서버가 파일을 인식할 수 있게 파일명 지정
					@Override
					public String getFilename() {
						return partName + ".png"; // 파일명
					}
				};
				// 포장된 파일을 partName(이름표) 붙여서 body에 넣어주기
				body.add(partName, resource);
			}
		} catch (Exception e) {
			log.error("{} 이미지 다운로드 실패: {}", partName, imageUrl, e);
			// todo: 특정 이미지 다운로드 실패 시 어떻게 처리할지 예외 처리 구현해야함
			throw new BaseException(BaseResponseStatus.SERVER_ERROR);
		}
	}
}
