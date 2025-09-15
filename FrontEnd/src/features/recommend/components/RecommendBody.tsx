/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import ProductCard from '@/common/components/ProductCard'
import {
  addToWishlist,
  getRecommendedProducts,
} from '@/features/recommend/apis/RecommendApis'

type Product = {
  id: string
  name: string
  brand: string
  price: number
  imageUrl: string
  liked: boolean | null
}

export default function RecommendBody() {
  const [page, setPage] = useState(0)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // const [totalPages, setTotalPages] = useState(0)/
  const navigate = useNavigate()
  const pageSize = 10

  // 인기 상품 불러오기
  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await getRecommendedProducts(page)
      const data = response.data

      setProducts(data.recommendedClothes.content)
      // setTotalPages(data.recommendedClothes.totalPages)
    } catch (err) {
      setError('추천 상품을 불러오지 못했어요.')
      console.error('Error fetching recommended products:', err)
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  // 찜하기, 찜한 상품 정보(id) 세션 저장
  const toggleLike = async (productId: string) => {
    try {
      const response = await addToWishlist(productId)

      if (response.status === 200) {
        // 하트 업데이트
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? { ...p, liked: !p.liked } : p)),
        )

        // sessionStorage에 찜한 상품 id 목록 동기화
        const likedProductIds: string[] = JSON.parse(
          sessionStorage.getItem('liked_products') || '[]',
        )

        const isAlreadyLiked = likedProductIds.includes(productId)

        if (!isAlreadyLiked) {
          // 없으면 추가
          likedProductIds.push(productId)
          sessionStorage.setItem(
            'liked_products',
            JSON.stringify(likedProductIds),
          )
        } else {
          // 있으면 제거
          const updatedLikedProductIds = likedProductIds.filter(
            (id) => id !== productId,
          )
          sessionStorage.setItem(
            'liked_products',
            JSON.stringify(updatedLikedProductIds),
          )
        }
      }
    } catch (error) {
      console.error('찜하기/찜 취소 처리 중 오류 발생:', error)
    }
  }

  // 페이지네이션 계산 (API의 totalPages가 없으면 로컬로 계산)
  const computedTotalPages = Math.max(
    Math.ceil(products.length / pageSize) || 1,
    1,
  )
  const startIndex = page * pageSize
  const endIndex = startIndex + pageSize
  const displayedProducts = products.slice(startIndex, endIndex)

  // 상품 상세로 이동
  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`)
  }

  return (
    <div css={containerStyle}>
      {loading && <div>로딩 중…</div>}
      {error && (
        <div
          css={css`
            color: #e03131;
          `}
        >
          {error}
        </div>
      )}

      <ul css={gridStyle}>
        {displayedProducts.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onClick={handleProductClick}
            onToggleLike={toggleLike}
          />
        ))}
      </ul>
      <div css={paginationContainerStyle}>
        {Array.from({ length: computedTotalPages }, (_, i) => (
          <button
            key={i}
            onClick={() => setPage(i)}
            css={pageButtonStyle(page === i)}
          >
            {i + 1}
          </button>
        ))}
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
`

const gridStyle = css`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(5, 200px);
  gap: 16px;

  @media (max-width: 992px) {
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
  }

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }
`

const paginationContainerStyle = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 32px;
`

const pageButtonStyle = (active: boolean, disabled = false) => css`
  border: 1px solid ${active ? '#333' : '#ddd'};
  background: ${active ? '#333' : '#fff'};
  color: ${active ? '#fff' : '#555'};
  border-radius: 8px;
  padding: 6px 10px;
  min-width: 36px;
  cursor: ${disabled ? 'not-allowed' : 'pointer'};
  opacity: ${disabled ? 0.6 : 1};
  font-size: 14px;
  transition: all 0.2s ease-in-out;

  &:hover {
    background: ${active ? '#000' : '#f0f0f0'};
    border-color: ${active ? '#000' : '#ccc'};
  }
`
