import apiInstance from '@/common/core/apiInstance'

type UserMetrics = {
  userId: string
  timestamp: string
  actionType: string
  productId: number | null
  searchTerm: string | null
}

// 사용자 지표 전송
export const sendUserMetrics = (data: UserMetrics) => {
  return apiInstance.post('/v1/recommend/save', data)
}

// (비로그인 시)인기 상품 조회
export const getPopularProducts = (
  category: string,
  page: number,
  size: number = 10,
) => {
  return apiInstance.get(
    `/products/rank?category=${category}&page=${page}&size=${size}`,
  )
}

// (로그인 시)추천 상품 조회, size default 10
export const getRecommendedProducts = (page: number, size: number = 10) => {
  return apiInstance.get(`/products/recommendation?page=${page}&size=${size}`)
}

// 찜하기
export const addToWishlist = (productId: number) => {
  return apiInstance.post(`/products/like/${productId}`)
}
