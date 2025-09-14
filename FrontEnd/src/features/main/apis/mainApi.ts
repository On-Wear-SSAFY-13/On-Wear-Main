import apiInstance from '@/common/core/apiInstance'

export const getPopularProducts = (
  category: string,
  page: number,
  size: number = 10,
) => {
  return apiInstance.get(
    `/products/rank?category=${category}&page=${page}&size=${size}`,
  )
}
