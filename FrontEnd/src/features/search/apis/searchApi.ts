import apiInstance from '@/common/core/apiInstance'
import fastApi from '@/common/core/apiFastInstance'

// 검색 API 응답 타입 정의
export interface SearchProduct {
  productId: string
  productImageUrl: string
  productBrand: string
  productName: string
  productPrice: number
  productUrl: string
  styleList: string[]
  isLiked: boolean
}

// SearchProduct를 Product 타입으로 변환하는 유틸리티 함수
export const convertSearchProductToProduct = (
  searchProduct: SearchProduct,
) => ({
  ...searchProduct,
  liked: searchProduct.isLiked, // API 응답의 isLiked를 Product 타입의 liked로 매핑
})

export interface SearchPageInfo {
  last: boolean
  totalElements: number
  totalPages: number
  first: boolean
  size: number
  number: number
  numberOfElements: number
  empty: boolean
}

export interface SearchResponse {
  success: boolean
  code: number
  message: string
  data: {
    content: SearchProduct[]
  } & SearchPageInfo
}

export interface SearchParams {
  keyword: string
  page?: number
  size?: number
}

// 상품 검색 API
export const searchProducts = async (
  params: SearchParams,
): Promise<SearchResponse> => {
  const { keyword, page = 0, size = 20 } = params

  const response = await apiInstance.get('/products/search', {
    params: {
      keyword,
      page,
      size,
    },
  })

  return response.data
}

// 검색 기록 조회 API
export const getSearchHistory = async (): Promise<{
  success: boolean
  code: number
  message: string
  data: string[]
}> => {
  const response = await apiInstance.get('/search/history')
  return response.data
}

// 검색 기록 삭제 API
export const deleteSearchHistory = async (
  keyword: string,
): Promise<{
  success: boolean
  code: number
  message: string
  data: null
}> => {
  const response = await apiInstance.delete('/search/history', {
    params: { keyword },
  })
  return response.data
}

// 인기 검색어 순위 조회 API
export const getPopularSearchRank = async (): Promise<{
  success: boolean
  code: number
  message: string
  data: string[]
}> => {
  const response = await apiInstance.get('/search/rank')
  return response.data
}

// 추천 상품에서 검색어 추출하는 타입 정의
export interface RecommendProduct {
  productId: string
  productName: string
  productBrand: string
  productPrice: number
  productImageUrl: string
  productUrl: string
  styleList: string[]
}

export interface RecommendResponse {
  recommended_products: RecommendProduct[]
  styleTags: Array<[string, number]>
  pagination: {
    current_page: number
    total_pages: number
  }
}

// 추천 상품 조회 API (검색어 추출용) - recommend 폴더의 fastApi 사용
export const getRecommendedProductsForSearch = async (
  page: number = 0,
  size: number = 5,
  memberId?: number,
): Promise<RecommendResponse> => {
  const params = new URLSearchParams({
    page: page.toString(),
    size: size.toString(),
  })

  if (memberId !== undefined) {
    params.append('member_id', memberId.toString())
  }

  const response = await fastApi.get(`/recommend?${params.toString()}`)
  return response.data
}

// 상품명에서 추천 검색어 추출하는 유틸리티 함수
export const extractSearchKeywords = (
  products: RecommendProduct[],
  styleTags: Array<[string, number]> = [],
): string[] => {
  const brandKeywords = new Set<string>()
  const styleKeywords = new Set<string>()
  const productKeywords = new Set<string>()

  // products가 undefined이거나 배열이 아닌 경우 빈 배열 반환
  if (!products || !Array.isArray(products)) {
    return []
  }

  products.forEach((product) => {
    // 브랜드명 추가
    if (product.productBrand && product.productBrand.trim()) {
      brandKeywords.add(product.productBrand.trim())
    }

    // 상품명에서 주요 키워드 추출 (괄호, 대괄호 제거)
    const cleanName = product.productName
      .replace(/\[.*?\]/g, '') // [8color] 같은 부분 제거
      .replace(/\(.*?\)/g, '') // (12GG) 같은 부분 제거
      .trim()

    // 공백으로 분리하여 주요 단어들 추출
    const words = cleanName.split(/\s+/).filter(
      (word) =>
        word.length > 1 && // 1글자 단어 제외
        !/^\d+$/.test(word) && // 숫자만 있는 단어 제외
        ![
          '케이블',
          '반팔',
          '긴팔',
          '니트',
          '티셔츠',
          '셔츠',
          '후드',
          '자켓',
          '코트',
          '바지',
          '청바지',
          '스커트',
          '원피스',
          '가방',
          '신발',
          '스니커즈',
          '부츠',
          '샌들',
          '슬리퍼',
          '모자',
          '스카프',
          '벨트',
          '시계',
          '반지',
          '목걸이',
          '귀걸이',
          '팔찌',
          '안경',
          '선글라스',
          '마스크',
          '장갑',
          '양말',
          '속옷',
          '잠옷',
          '수영복',
          '운동복',
          '정장',
          '드레스',
          '한복',
          '기모',
          '쭈리',
          '오버핏',
          '슬림핏',
          '레귤러핏',
          '와이드핏',
          '스트레이트핏',
          '테이퍼드핏',
          '스키니핏',
          '부츠컷핏',
          '플레어핏',
          '벨보텀핏',
          '하이웨이스트핏',
          '로우웨이스트핏',
          '미드웨이스트핏',
          '크롭핏',
          '롱핏',
          '숏핏',
          '미니핏',
          '맥시핏',
          '미디핏',
        ].includes(word), // 일반적인 의류 용어 제외
    )

    words.forEach((word) => {
      if (word.length >= 2) {
        productKeywords.add(word)
      }
    })

    // 스타일 태그도 추가 (styleList가 존재하는 경우에만)
    if (product.styleList && Array.isArray(product.styleList)) {
      product.styleList.forEach((style) => {
        if (style && style.length > 1) {
          styleKeywords.add(style)
        }
      })
    }
  })

  // API에서 받은 styleTags도 추가
  styleTags.forEach(([tag]) => {
    if (tag && tag.length > 1) {
      styleKeywords.add(tag)
    }
  })

  // 고정 비율로 선택: 브랜드명 1개, 스타일 태그 2개, 상품명 2개
  const result: string[] = []

  // 1순위: 브랜드명 1개 (길이순)
  const sortedBrands = Array.from(brandKeywords).sort(
    (a, b) => a.length - b.length,
  )
  if (sortedBrands.length > 0) {
    result.push(sortedBrands[0])
  }

  // 2순위: 스타일 태그 2개 (길이순)
  const sortedStyles = Array.from(styleKeywords).sort(
    (a, b) => a.length - b.length,
  )
  result.push(...sortedStyles.slice(0, 2))

  // 3순위: 상품명 키워드 2개 (길이순)
  const sortedProducts = Array.from(productKeywords).sort(
    (a, b) => a.length - b.length,
  )
  result.push(...sortedProducts.slice(0, 2))

  return result
}
