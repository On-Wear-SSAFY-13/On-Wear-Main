/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import ProductCard from '@/common/components/ProductCard'
import { getRecommendedProducts } from '@/features/recommend/apis/RecommendApis'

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
  const [error, setError] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const navigate = useNavigate()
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

  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`)
  }

  return (
    <div css={containerStyle}>
      {error && <div css={errorStyle}>{error}</div>}
      <div css={sliderContainerStyle}>
        <ul css={gridStyle}>
          {visibleProducts.map((p) => (
            <ProductCard
              key={p.productId}
              product={p}
              onClick={() => handleProductClick(p.productId)}
            />
          ))}
        </ul>
      </div>
    </div>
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
  overflow: hidden;
  position: relative;
  width: 100%;
`

const gridStyle = css`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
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
