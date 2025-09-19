/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState, useEffect, useCallback } from 'react'
import ProductCard from '@/common/components/ProductCard'
import ClothesDetailModal from '@/common/clothes_detail/pages/ClothesDetailModal'
import {
  getRecommendedProducts,
  addToWishlist,
  getWishlist,
  sendUserMetrics,
} from '@/features/recommend/apis/RecommendApis'
import { getProductDetail } from '@/common/clothes_detail/apis/clothesDetailApi'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'
import NeedLoginToast from '@/common/components/NeedLoginToast'
import { useAuthStore } from '@/common/auth'

type RecommendedProduct = {
  productId: string
  similarityScore: number
  productName: string
  productBrand: string
  productPrice: number
  productImageUrl: string
  productUrl: string
  styleList: Array<string> | null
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

export default function IsHotItemsBody() {
  const { member } = useAuthStore()
  const [products, setProducts] = useState<RecommendedProduct[]>([])
  const [visibleProducts, setVisibleProducts] = useState<RecommendedProduct[]>(
    [],
  )
  const [selectedProduct, setSelectedProduct] = useState<ClothesData | null>(
    null,
  )
  const [wishlist, setWishlist] = useState<LikedProduct[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showLoginToast, setShowLoginToast] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const productsToShow = 10 // 한 번에 보여줄 상품 수
  const slideInterval = 5000 // 슬라이드 간격 (3초)

  // 찜 목록 조회
  const fetchWishlist = useCallback(async () => {
    try {
      const response = await getWishlist()
      const wishlistProducts = response.data.data
      setWishlist(wishlistProducts)
    } catch (err) {
      console.error('Error fetching wishlist products:', err)
    }
  }, [])

  const fetchProducts = useCallback(async () => {
    setError(null)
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

      const response = await getRecommendedProducts(0, 20) // 더 많은 상품을 가져옴
      const { recommended_products } = response.data.result

      // 중복 제거 방어 코드
      const uniqueProducts = Array.from(
        new Map(
          recommended_products.map((p: RecommendedProduct) => [p.productId, p]),
        ).values(),
      )

      setProducts(uniqueProducts as RecommendedProduct[])

      // 로딩 완료
      clearInterval(progressInterval)
      setLoadingProgress(100)
      setTimeout(() => {
        setIsLoading(false)
      }, 300)
    } catch (err) {
      setError('추천 상품을 불러오지 못했어요.')
      console.error('Error fetching recommended products:', err)
      setIsLoading(false)
    }
  }, [wishlist])

  useEffect(() => {
    fetchWishlist()
  }, [fetchWishlist])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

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

  // 자동 슬라이드
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        const nextIndex = prevIndex + 1
        return nextIndex >= products.length ? 0 : nextIndex
      })
    }, slideInterval)

    return () => clearInterval(interval)
  }, [products.length, slideInterval])

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedProduct(null)
  }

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

  const handlePrevClick = () => {
    setCurrentIndex((prevIndex) => {
      const nextIndex = prevIndex - 1
      return nextIndex < 0 ? Math.max(products.length - 1, 0) : nextIndex
    })
  }

  const handleNextClick = () => {
    setCurrentIndex((prevIndex) => {
      const nextIndex = prevIndex + 1
      return nextIndex >= products.length ? 0 : nextIndex
    })
  }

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

  // 모달에서 하트 상태 동기화
  const handleModalLikeChange = (productId: string, isLiked: boolean) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.productId === productId ? { ...p, liked: isLiked } : p,
      ),
    )
  }
  return (
    <>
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
            {error && <div css={errorStyle}>{error}</div>}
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
                    onToggleLike={onToggleLike}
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
          </>
        )}
      </div>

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
    </>
  )
}

const containerStyle = css`
  display: flex;
  flex-direction: column;
  padding: 40px;
  max-width: 100%;
  margin: 0 auto;
  overflow: hidden;
`

const errorStyle = css`
  text-align: center;
  padding: 20px;
  color: #e03131;
  font-size: 16px;
`

const sliderContainerStyle = css`
  position: relative;
  width: 100%;
  max-width: 1400px;
  padding: 0 60px;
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
  margin: 0;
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
