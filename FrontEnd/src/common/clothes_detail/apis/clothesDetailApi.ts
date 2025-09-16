import apiInstance from '@/common/core/apiInstance'

export interface ProductDetailResponse {
  success: boolean
  code: number
  message: string
  data: {
    productId: string
    productImageUrl: string
    productBrand: string
    productName: string
    productPrice: number
    productUrl: string
    styleList: string[]
    isLiked: boolean
  } | null
}

export interface ProductDetailRequest {
  productId: string
}

/**
 * 상품 상세 정보 조회
 * @param productId 상품 ID
 * @returns 상품 상세 정보
 */
export const getProductDetail = async (
  productId: string,
): Promise<ProductDetailResponse> => {
  const response = await apiInstance.get<ProductDetailResponse>(
    `/products/detail/${productId}`,
  )
  return response.data
}

export interface LikeResponse {
  success: boolean
  code: number
  message: string
  data: null
}

/**
 * 상품 찜하기/찜취소
 * @param productId 상품 ID
 * @returns 찜하기 결과
 */
export const toggleProductLike = async (
  productId: string,
): Promise<LikeResponse> => {
  const response = await apiInstance.post<LikeResponse>(
    `/products/likes/${productId}`,
  )
  return response.data
}
