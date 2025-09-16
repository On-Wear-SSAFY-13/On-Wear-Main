import fastApi from '@/common/core/apiFastInstance'
import apiInstance from '@/common/core/apiInstance'
import localFastApi from '@/common/core/temInstance'

export const getPopularProducts = (
  category: string,
  page: number,
  size: number = 10,
) => {
  return fastApi.get(
    `/products/rank?category=${category}&page=${page}&size=${size}`,
  )
}

// 찜하기
export const addToWishlist = (productId: string) => {
  return apiInstance.post(`/products/likes/${productId}`)
}

type UserMetrics = {
  userId: number
  timestamp: string
  actionType: 'like' | 'unlike'
  itemId: string | null
  searchTerm: string | null
}

// 사용자 지표 전송
export const sendUserMetrics = (data: UserMetrics[]) => {
  return localFastApi.post('/fast/user/save', data)
}
