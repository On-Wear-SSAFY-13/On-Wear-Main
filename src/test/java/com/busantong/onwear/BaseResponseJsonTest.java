package com.busantong.onwear;

import static org.assertj.core.api.Assertions.*;

import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.json.JsonTest;
import org.springframework.http.HttpStatus;

import com.busantong.onwear.global.response.BaseResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;

@JsonTest
public class BaseResponseJsonTest {

	@Autowired
	private ObjectMapper om;

	@Test
	@DisplayName("BaseResponse 직렬화 시 의도한 JSON 구조가 생성되는지 검증")
	void baseResponseSerializationTest() throws Exception {
		// given: 테스트 데이터 준비
		List<Map<String, Object>> mannequins = List.of(
			Map.of("mannequinId", 1, "mannequinImageUrl", "default_mannequin_image"),
			Map.of("mannequinId", 101, "mannequinImageUrl",
				"https://your-s3-bucket-name.s3.region.amazonaws.com/images/mannequin_abc.jpg")
		);

		BaseResponse<List<Map<String, Object>>> response =
			new BaseResponse<>(
				HttpStatus.OK,
				true,
				200,
				"요청에 성공하였습니다.",
				mannequins
			);

		// when: 직렬화
		String json = om.writeValueAsString(response);
		System.out.println(json);
		// then
		assertThat(json).contains("\"success\" : true");
		assertThat(json).contains("\"code\" : 200");
		assertThat(json).contains("\"message\" : \"요청에 성공하였습니다.\"");
		assertThat(json).contains("\"data\" : [");
		assertThat(json).doesNotContain("httpStatus");
	}
}
