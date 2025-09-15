/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import ProductCard from '@/common/components/ProductCard'
import { getPopularProducts } from '@/features/recommend/apis/RecommendApis'

type PopularProduct = {
  productId: string
  productImageUrl: string
  productBrand: string
  productName: string
  productPrice: number
  liked: boolean | null
}

type Category = {
  id: string
}

const CATEGORIES: Category[] = [
  { id: 'lower/cotton' },
  { id: 'lower/denim' },
  { id: 'lower/leggings' },
  { id: 'lower/short' },
  { id: 'lower/suit' },
  { id: 'lower/training' },
  { id: 'upper/hoddie' },
  { id: 'upper/knitSweater' },
  { id: 'upper/longSleeve' },
  { id: 'upper/manToManSweat' },
  { id: 'upper/piqueCollarTee' },
  { id: 'upper/shirtBlouse' },
  { id: 'upper/shortSleeve' },
  { id: 'upper/sleevelessTee' },
]

export default function IsHotItemsBody() {
  const [page, setPage] = useState(0)
  const [products, setProducts] = useState<PopularProduct[]>([])
  const [category, setCategory] = useState('lower/cotton')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [totalPages, setTotalPages] = useState(0)
  const navigate = useNavigate()
  const pageSize = 10

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await getPopularProducts(category, page, pageSize)
      const productsInfo = response.data.data.popularClothes.content
      setProducts(productsInfo)

      const totalPages = response.data.data.popularClothes.totalPages
      setTotalPages(totalPages)
    } catch (err) {
      setError('인기 상품을 불러오지 못했어요.')
      console.error('Error fetching popular products:', err)
    } finally {
      setLoading(false)
    }
  }, [category, page, pageSize])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`)
  }

  // ProductCard 컴포넌트에 맞게 데이터 변환
  const transformedProducts = products.map((product) => ({
    id: product.productId,
    name: product.productName,
    brand: product.productBrand,
    price: product.productPrice,
    imageUrl: product.productImageUrl,
    liked: product.liked || null,
  }))

  const handleCategoryClick = (categoryId: string) => {
    setCategory(categoryId)
    setPage(0)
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
      <div css={categoryContainerStyle}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategoryClick(cat.id)}
            css={categoryButtonStyle(cat.id === category)}
          >
            {cat.id}
          </button>
        ))}
      </div>
      <ul css={gridStyle}>
        {transformedProducts.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onClick={() => handleProductClick(p.id)}
          />
        ))}
      </ul>
      <div css={paginationContainerStyle}>
        {Array.from({ length: totalPages }, (_, i) => (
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

const categoryContainerStyle = css`
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
`

const categoryButtonStyle = (active: boolean) => css`
  padding: 8px 16px;
  border: 2px solid ${active ? '#333' : '#ddd'};
  background: ${active ? '#333' : '#fff'};
  color: ${active ? '#fff' : '#333'};
  border-radius: 20px;
  font-size: 16px;
  font-weight: ${active ? '600' : '400'};
  cursor: pointer;
  transition: all 0.2s ease-in-out;

  &:hover {
    background: ${active ? '#000' : '#f0f0f0'};
    border-color: ${active ? '#000' : '#ccc'};
  }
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
