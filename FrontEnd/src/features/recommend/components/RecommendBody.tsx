/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState, useCallback, useEffect } from 'react'
import ProductCard from '@/common/components/ProductCard'
import ClothesDetailModal from '@/common/clothes_detail/pages/ClothesDetailModal'
import NeedLoginToast from '@/common/components/NeedLoginToast'
import {
  addToWishlist,
  getRecommendedProducts,
  getWishlist,
  sendUserMetrics,
} from '@/features/recommend/apis/RecommendApis'
import { getProductDetail } from '@/common/clothes_detail/apis/clothesDetailApi'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'
import { useAuthStore } from '@/common/auth'

type StyleTag = [string, number] // [태그명, 빈도수]

type Product = {
  productId: string
  productName: string
  productBrand: string
  productPrice: number
  productImageUrl: string
  productUrl: string
  styleList: Array<string>
  liked: boolean
}

type LikedProduct = {
  productId: string
  productUrl: string
  productCategory: string
}

type LikeActionLog = {
  userId: number
  timestamp: string
  actionType: 'like' | 'unlike'
  productId: string | null
  searchTerm: string | null
}

interface RecommendResponse {
  recommended_products: Product[]
  styleTags: StyleTag[]
  pagination: {
    current_page: number
    total_pages: number
  }
}

export default function RecommendBody() {
  const { member } = useAuthStore()
  const [products, setProducts] = useState<Product[]>([])
  const [visibleProducts, setVisibleProducts] = useState<Product[]>([])
  const [styleTags, setStyleTags] = useState<StyleTag[]>([])
  const [wishlist, setWishlist] = useState<LikedProduct[]>([])
  const [state, setState] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [selectedProduct, setSelectedProduct] = useState<ClothesData | null>(
    null,
  )
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showLoginToast, setShowLoginToast] = useState(false)
  const productsToShow = 10 // 한 번에 보여줄 상품 수
  const slideInterval = 5000 // 슬라이드 간격 (5초)
  const member_id = member ? member.memberId : 0

  // 찜 목록 조회
  const fetchWishlist = useCallback(async () => {
    try {
      const response = await getWishlist()
      const wishlistProducts = response.data.data
      setWishlist(wishlistProducts)
    } catch (err) {
      setState('찜 목록을 불러오지 못했어요.')
      console.error('Error fetching wishlist products:', err)
    }
  }, [])

  // 인기 상품 불러오기
  const fetchProducts = useCallback(async () => {
    setState(null)
    setIsLoading(true)
    setLoadingProgress(0)

    try {
      // 프로그레스 바 시뮬레이션
      const progressInterval = setInterval(() => {
        setLoadingProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + Math.random() * 15
        })
      }, 100)

      const response = await getRecommendedProducts(0, 100, member_id)
      const { recommended_products, styleTags: tags } = response.data
        .result as RecommendResponse

      const likedIds = new Set(wishlist.map((item) => item.productId))
      const productsWithLikes = recommended_products.map(
        (product: Product) => ({
          ...product,
          liked: likedIds.has(product.productId),
        }),
      )

      setProducts(productsWithLikes)

      if (tags) {
        setStyleTags(tags.slice(0, 3)) // 상위 3개 스타일 태그만 선택
      } else {
        setState(`지금은 데이터가 없어, 대신 인기 상품을 먼저 보여드려요.`)
        console.log('No style tags found.')
      }

      // 로딩 완료
      clearInterval(progressInterval)
      setLoadingProgress(100)
      setTimeout(() => {
        setIsLoading(false)
      }, 300)
    } catch (err) {
      console.error('Error fetching recommended products:', err)
      setIsLoading(false)
    }
  }, [member_id, wishlist])

  // 현재 보여줄 상품들을 업데이트하는 함수
  const updateVisibleProducts = useCallback(() => {
    const start = currentIndex
    const end = currentIndex + productsToShow
    let visibleItems = products.slice(start, end)

    // 배열 끝에 도달했을 때 처음부터 다시 채우기
    if (visibleItems.length < productsToShow) {
      const remaining = productsToShow - visibleItems.length
      visibleItems = [...visibleItems, ...products.slice(0, remaining)]
    }

    setVisibleProducts(visibleItems)
  }, [currentIndex, products, productsToShow])

  // 상품 목록이 변경될 때마다 보여줄 상품 업데이트
  useEffect(() => {
    updateVisibleProducts()
  }, [products, updateVisibleProducts])

  // 자동 슬라이드 효과
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        const nextIndex = prevIndex + 1
        return nextIndex >= products.length ? 0 : nextIndex
      })
    }, slideInterval)

    return () => clearInterval(interval)
  }, [products.length, slideInterval])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  useEffect(() => {
    fetchWishlist()
  }, [fetchWishlist])

  // 찜하기, 찜한 상품 정보(id) 세션 저장
  const onToggleLike = async (id: string) => {
    if (!member) {
      setShowLoginToast(true)
      return
    }

    const response = await addToWishlist(id)
    if (response.status === 200) {
      // 하트 업데이트
      setProducts((prev) =>
        prev.map((p) => (p.productId === id ? { ...p, liked: !p.liked } : p)),
      )
    }

    const existingLogs: LikeActionLog[] = JSON.parse(
      sessionStorage.getItem('liked_products') || '[]',
    )

    // 해당 상품이 이미 찜 목록에 있는지 확인
    const isAlreadyLiked = existingLogs.some((log) => log.productId === id)

    const newLog: LikeActionLog = {
      userId: member?.memberId || 0,
      timestamp: new Date().toISOString(),
      actionType: 'like',
      productId: id,
      searchTerm: null,
    }

    // filter로 새로운 배열 반환하기 때문에 사용
    let updatedLogs: LikeActionLog[]

    if (!isAlreadyLiked) {
      updatedLogs = [...existingLogs, newLog]
    } else {
      updatedLogs = existingLogs.filter((log) => log.productId !== id)
    }

    // 로그를 세션 스토리지에 저장
    sessionStorage.setItem('liked_products', JSON.stringify(updatedLogs))

    // 찜한 상품이 5개 이상이면 서버에 저장
    if (updatedLogs.length >= 5) {
      try {
        await sendUserMetrics(updatedLogs)
        console.log('찜 목록이 5개가 되어 서버로 전송되었습니다.')
        // 저장 후 세션 스토리지 비우기 등 추가 로직
        sessionStorage.removeItem('liked_products')
      } catch (error) {
        console.error('서버 저장 중 오류 발생:', error)
      }
    }
  }

  // 상품 상세 모달 열기
  const handleProductClick = async (productId: string) => {
    try {
      const response = await getProductDetail(productId)

      if (response.success && response.data) {
        const clothesData: ClothesData = {
          productId: response.data.productId,
          productBrand: response.data.productBrand,
          productName: response.data.productName,
          productPrice: response.data.productPrice,
          productImageUrl: response.data.productImageUrl,
          productUrl: response.data.productUrl,
          styleList: response.data.styleList,
          liked: response.data.isLiked,
        }
        setSelectedProduct(clothesData)
        setIsModalOpen(true)
      }
    } catch (err) {
      console.error('Error fetching product detail:', err)
    }
  }

  // 모달 닫기
  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedProduct(null)
  }

  // 모달에서 찜 상태 변경
  const handleModalLikeChange = (productId: string, isLiked: boolean) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.productId === productId ? { ...p, liked: isLiked } : p,
      ),
    )
    if (selectedProduct && selectedProduct.productId === productId) {
      setSelectedProduct((prev) => (prev ? { ...prev, liked: isLiked } : null))
    }
  }

  const handlePrevClick = () => {
    setCurrentIndex((prevIndex) => {
      const nextIndex = prevIndex - productsToShow
      return nextIndex < 0
        ? Math.max(products.length - productsToShow, 0)
        : nextIndex
    })
  }

  const handleNextClick = () => {
    setCurrentIndex((prevIndex) => {
      const nextIndex = prevIndex + productsToShow
      return nextIndex >= products.length ? 0 : nextIndex
    })
  }

  return (
    <div css={containerStyle}>
      {isLoading ? (
        <div css={loadingContainerStyle}>
          <div css={loadingTextStyle}>추천 상품을 찾고 있어요...</div>
          <div css={progressBarContainerStyle}>
            <div css={progressBarStyle}>
              <div
                css={progressFillStyle}
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
            <div css={progressTextStyle}>{Math.round(loadingProgress)}%</div>
          </div>
        </div>
      ) : (
        <>
          {state && <div css={stateStyle}>{state}</div>}

          <div css={styleTagsContainerStyle}>
            {styleTags.map(([tag]) => (
              <div key={tag} css={styleTagStyle}>
                #{tag}
              </div>
            ))}
          </div>
        </>
      )}

      {!isLoading && (
        <div css={sliderContainerStyle}>
          <button
            css={sliderButtonStyle('left')}
            onClick={handlePrevClick}
            aria-label="이전 상품"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <ul css={gridStyle}>
            {visibleProducts.map((p) => (
              <ProductCard
                key={p.productId}
                product={p}
                onClick={() => handleProductClick(p.productId)}
                onToggleLike={() => onToggleLike(p.productId)}
              />
            ))}
          </ul>
          <button
            css={sliderButtonStyle('right')}
            onClick={handleNextClick}
            aria-label="다음 상품"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      )}

      {/* 상품 상세 모달 */}
      {selectedProduct && (
        <ClothesDetailModal
          open={isModalOpen}
          onClose={handleCloseModal}
          data={selectedProduct}
          onLikeChange={handleModalLikeChange}
        />
      )}

      {/* 로그인 필요 토스트 */}
      <NeedLoginToast
        show={showLoginToast}
        onClose={() => setShowLoginToast(false)}
        message="로그인이 필요합니다."
      />
    </div>
  )
}

const containerStyle = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 100%;
  width: 100%;
  margin: -4px 0;
  overflow: hidden;
  padding: 0 10px;
`

const stateStyle = css`
  text-align: center;
  font-size: 22px;
  font-weight: 600;
  color: #868e96; /* 진한 블랙에 가까운 톤 */
  margin-bottom: 8px;
`

const styleTagsContainerStyle = css`
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  justify-content: center;
`

const styleTagStyle = css`
  background: #f1f3f5;
  color: #495057;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s ease-in-out;

  &:hover {
    background: #e9ecef;
  }
`

const sliderContainerStyle = css`
  position: relative;
  width: 100%;
  max-width: 1400px;
  padding: 0 60px;
  margin: -4px 0;
`

const sliderButtonStyle = (position: 'left' | 'right') => css`
  position: absolute;
  ${position}: 10px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 1;
  background: #ffffff;
  border: 2px solid #e9ecef;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #333;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

  &:hover {
    background: #f8f9fa;
    border-color: #dee2e6;
    color: #000;
    transform: translateY(-50%) scale(1.05);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
  }

  &:focus {
    outline: none;
    border-color: #4dabf7;
    box-shadow: 0 0 0 3px rgba(77, 171, 247, 0.2);
  }

  &:active {
    transform: translateY(-50%) scale(0.95);
  }
`

const gridStyle = css`
  list-style: none;
  padding: 0;
  display: grid;
  width: 100%;
  grid-template-columns: repeat(5, 1fr);
  gap: 24px;
  transition: transform 0.5s ease-in-out;

  @media (max-width: 992px) {
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
`

const loadingContainerStyle = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  min-height: 300px;
`

const loadingTextStyle = css`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 30px;
  text-align: center;
`

const progressBarContainerStyle = css`
  width: 100%;
  max-width: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
`

const progressBarStyle = css`
  width: 100%;
  height: 8px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
`

const progressFillStyle = css`
  height: 100%;
  background: linear-gradient(135deg, #274bc9 0%, #3b82f6 50%, #93c5fd 100%);
  border-radius: 4px;
  transition: width 0.3s ease-in-out;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.4),
      transparent
    );
    animation: shimmer 1.5s infinite;
  }

  @keyframes shimmer {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
`

const progressTextStyle = css`
  font-size: 14px;
  font-weight: 500;
  color: #666;
  text-align: center;
`
