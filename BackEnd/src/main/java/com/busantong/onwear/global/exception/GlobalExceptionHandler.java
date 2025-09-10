package com.busantong.onwear.global.exception;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.busantong.onwear.global.response.BaseResponse;
import com.busantong.onwear.global.response.BaseResponseStatus;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

	// BaseException을 잡는 핸들러
	@ExceptionHandler(BaseException.class)
	public ResponseEntity<BaseResponse<Void>> handleBaseException(BaseException e) {
		log.error("BaseException occurred: {}", e.getMessage(), e);
		BaseResponseStatus status = e.getStatus();
		// 2번 생성자를 사용하여 실패 응답 생성
		BaseResponse<Void> responseBody = new BaseResponse<>(status);
		return new ResponseEntity<>(responseBody, status.getHttpStatus());
	}
}