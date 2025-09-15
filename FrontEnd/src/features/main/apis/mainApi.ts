import fastApi from '@/common/core/apiFastInstance'
import apiInstance from '@/common/core/apiInstance'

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
