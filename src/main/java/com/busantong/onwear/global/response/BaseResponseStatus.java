package com.busantong.onwear.global.response;

import org.springframework.http.HttpStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;

@AllArgsConstructor
@Getter
public enum BaseResponseStatus {
	/**
	 * 200 : 요청 성공
	 */
	SUCCESS(true, HttpStatus.OK, 200, "요청에 성공했습니다."),
	CREATED(true, HttpStatus.CREATED, 201, "생성에 성공했습니다."),

	/**
	 * -10300 : 마네킹 에러
	 */
	MANNEQUIN_NOT_FOUND(false, HttpStatus.NOT_FOUND, -10300, "존재하지않는 마네킹입니다."),
	NOT_OWNER_MANNEQUIN(false, HttpStatus.FORBIDDEN, -10301, "본인의 마네킹이 아닙니다."),
	ALREADY_DEFAULT_IMAGE(false, HttpStatus.BAD_REQUEST, -10302, "기본 마네킹 이미지는 변경할 수 없습니다."),

	/**
	 * -10400 : 사용자 요청 에러
	 */
	BAD_REQUEST(false, HttpStatus.BAD_REQUEST, -10400, "잘못된 요청입니다."),
	INVALID_ACCESS_TOKEN(false, HttpStatus.UNAUTHORIZED, -10401, "유효하지 않은 엑세스 토큰입니다."),
	USER_NOT_FOUND(false, HttpStatus.NOT_FOUND, -10402, "존재하지 않는 사용자입니다."),
	NEED_LOGIN(false, HttpStatus.BAD_REQUEST, -10403, "로그인이 필요한 서비스입니다."),
	EMPTY_FILE(false, HttpStatus.NOT_FOUND, -10404, "파일이 존재하지 않습니다."),

	/**
	 * -10500 : 서버 에러
	 */
	SERVER_ERROR(false, HttpStatus.INTERNAL_SERVER_ERROR, -10500, "요청 처리 중 서버 오류가 발생했습니다."),
	RESOURCE_SERVER_ERROR(false, HttpStatus.INTERNAL_SERVER_ERROR, -10501, "리소스 서버로부터 정보를 불러올 수 없습니다."),
	TOKEN_READ_ERROR(false, HttpStatus.INTERNAL_SERVER_ERROR, -10502, "토큰 정보를 읽어올 수 없습니다."),
	UNEXPECTED_ERROR(false, HttpStatus.INTERNAL_SERVER_ERROR, -10503, "예기치 못한 이유로 오류가 발생했습니다."),

	/**
	 * -10600 : 카테고리, 상품 에러
	 */
	PAGE_NUMBER_INVALID(false, HttpStatus.BAD_REQUEST, -10601, "페이지 번호는 0 이상이어야 합니다."),
	PRODUCT_COUNT_INVALID(false, HttpStatus.BAD_REQUEST, -10602, "상품 개수는 1 이상이어야 합니다."),
	PRODUCT_COUNT_EXCEED_LIMIT(false, HttpStatus.BAD_REQUEST, -10606, "상품 개수는 100 이하이어야 합니다."),
	CATEGORY_INVALID(false, HttpStatus.BAD_REQUEST, -10600, "존재하지 않거나 잘못된 카테고리입니다."),
	CATEGORY_DUPLICATE(false, HttpStatus.CONFLICT, -10603, "중복된 카테고리입니다."),
	PRODUCT_NOT_FOUND(false, HttpStatus.NOT_FOUND, -10604, "존재하지 않는 상품입니다."),
	WISHLIST_PRODUCT_NOT_FOUND(false, HttpStatus.NOT_FOUND, -10605, "찜 목록에 존재하지 않는 상품입니다."),
	CANT_SEARCH_PRODUCT(false, HttpStatus.NOT_FOUND, -10606, "검색어에 일치하는 상품이 없습니다."),

	/**
	 * -10700 : 코디 에러
	 */
	COORDINATION_NOT_FOUND(false, HttpStatus.NOT_FOUND, -10700, "존재하지 않는 코디입니다."),
	NOT_OWNER_COORDINATION(false, HttpStatus.FORBIDDEN, -10701, "본인의 코디가 아닙니다.");

	private final boolean isSuccess;
	private final HttpStatus httpStatus;
	private final int code;
	private final String message;

}