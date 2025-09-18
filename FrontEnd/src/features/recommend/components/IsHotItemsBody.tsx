/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState, useEffect, useCallback } from 'react'
import ProductCard from '@/common/components/ProductCard'
import ClothesDetailModal from '@/common/clothes_detail/pages/ClothesDetailModal'
import { getRecommendedProducts } from '@/features/recommend/apis/RecommendApis'
import { getProductDetail } from '@/common/clothes_detail/apis/clothesDetailApi'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'
import NeedLoginToast from '@/common/components/NeedLoginToast'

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

export default function IsHotItemsBody() {
  const [products, setProducts] = useState<RecommendedProduct[]>([])
  const [visibleProducts, setVisibleProducts] = useState<RecommendedProduct[]>(
    [],
  )
  const [selectedProduct, setSelectedProduct] = useState<ClothesData | null>(
    null,
  )
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showLoginToast, setShowLoginToast] = useState(false)
  const productsToShow = 10 // 한 번에 보여줄 상품 수
  const slideInterval = 5000 // 슬라이드 간격 (3초)

  const fetchProducts = useCallback(async () => {
    setError(null)

    try {
      const response = await getRecommendedProducts(0, 20) // 더 많은 상품을 가져옴
      const { recommended_products } = response.data.result

      // 중복 제거 방어 코드
      const uniqueProducts = Array.from(
        new Map(
          recommended_products.map((p: RecommendedProduct) => [p.productId, p]),
        ).values(),
      )

      setProducts(uniqueProducts as RecommendedProduct[])
    } catch (err) {
      setError('추천 상품을 불러오지 못했어요.')
      console.error('Error fetching recommended products:', err)
    }
  }, [])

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

  const onToggleLike = () => {
    setShowLoginToast(true)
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
  return (
    <>
      <div css={containerStyle}>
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
      </div>

      {/* 상품 상세 모달 */}
      {selectedProduct && (
        <ClothesDetailModal
          open={isModalOpen}
          onClose={handleCloseModal}
          data={selectedProduct}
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
  max-width: 1200px;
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
  max-width: 1320px;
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
