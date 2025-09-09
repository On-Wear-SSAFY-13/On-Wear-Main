package com.busantong.onwear.global.response;

import org.springframework.http.HttpStatus;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;

@JsonPropertyOrder({"isSuccess", "code", "message", "data"})
public record BaseResponse<T>(
	@JsonIgnore
	HttpStatus httpStatus,
	boolean isSuccess,
	int code,
	String message,
	@JsonInclude(JsonInclude.Include.NON_NULL)
	T data
) {
	// 성공 시 사용할 생성자
	public BaseResponse(T data) {
		this(BaseResponseStatus.SUCCESS.getHttpStatus(),
			BaseResponseStatus.SUCCESS.isSuccess(),
			BaseResponseStatus.SUCCESS.getCode(),
			BaseResponseStatus.SUCCESS.getMessage(),
			data);
	}

	// 실패 또는 특정 성공시 사용할 생성자
	public BaseResponse(BaseResponseStatus status) {
		this(status.getHttpStatus(),
			status.isSuccess(),
			status.getCode(),
			status.getMessage(),
			null);
	}
}