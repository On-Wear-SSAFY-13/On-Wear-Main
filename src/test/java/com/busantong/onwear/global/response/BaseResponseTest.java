package com.busantong.onwear.global.response;

import java.util.List;
import java.util.Map;

import org.assertj.core.api.Assertions;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.json.JsonTest;
import org.springframework.http.HttpStatus;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jayway.jsonpath.JsonPath;

@JsonTest
public class BaseResponseTest {

	@Autowired
	private ObjectMapper om;

	@Test
	@DisplayName("BaseResponse 직렬화 시 JSON 구조 검증")
	void baseResponseSerializationTest() throws Exception {
		List<Map<String, Object>> mannequins = List.of(
			Map.of("mannequinId", 1, "mannequinImageUrl", "default_mannequin_image"),
			Map.of("mannequinId", 101, "mannequinImageUrl",
				"https://your-s3-bucket-name.s3.region.amazonaws.com/images/mannequin_abc.jpg")
		);

		BaseResponse<List<Map<String, Object>>> response =
			new BaseResponse<>(HttpStatus.OK, true, 200, "요청에 성공하였습니다.", mannequins);

		String json = om.writeValueAsString(response);

		// Cast the result to the expected type to resolve the ambiguity
		Assertions.assertThat((Boolean)JsonPath.read(json, "$.success")).isEqualTo(true);
		Assertions.assertThat((Integer)JsonPath.read(json, "$.code")).isEqualTo(200);
		Assertions.assertThat((String)JsonPath.read(json, "$.message")).isEqualTo("요청에 성공하였습니다.");
		Assertions.assertThat((Integer)JsonPath.read(json, "$.data[0].mannequinId")).isEqualTo(1);
		Assertions.assertThat((String)JsonPath.read(json, "$.data[1].mannequinImageUrl"))
			.isEqualTo("https://your-s3-bucket-name.s3.region.amazonaws.com/images/mannequin_abc.jpg");
	}
}
