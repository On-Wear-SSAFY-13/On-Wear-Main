import apiInstance from '@/common/core/apiInstance'

export interface PopularProduct {
  productId: string
  productImageUrl: string
  productBrand: string
  productName: string
  productPrice: number
  productUrl: string
  styleList: Array<string> | null
  liked: boolean
}

export interface PopularClothesResponse {
  popularClothes: {
    content: PopularProduct[]
    pageable: {
      sort: {
        sorted: boolean
        unsorted: boolean
        empty: boolean
      }
      offset: number
      pageNumber: number
      pageSize: number
      paged: boolean
      unpaged: boolean
    }
    last: boolean
    totalPages: number
    totalElements: number
    size: number
    number: number
    sort: {
      sorted: boolean
      unsorted: boolean
      empty: boolean
    }
    first: boolean
    numberOfElements: number
    empty: boolean
  }
}

export interface HotItemsApiResponse {
  success: boolean
  code: number
  message: string
  data: PopularClothesResponse
}

/**
 * 인기 상품 조회
 * @param category 카테고리
 * @param page 페이지 번호 (기본값: 0)
 * @param size 상품 개수 (기본값: 10)
 * @returns 인기 상품 목록
 */
export const getPopularProducts = async (
  category: string,
  page: number = 0,
  size: number = 10,
): Promise<HotItemsApiResponse> => {
  const response = await apiInstance.get<HotItemsApiResponse>(
    `/products/rank?category=${category}&page=${page}&size=${size}`,
  )
  return response.data
}
