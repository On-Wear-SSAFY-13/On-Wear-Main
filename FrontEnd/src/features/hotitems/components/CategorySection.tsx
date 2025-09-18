/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import ProductSection from './ProductSection'
import type { PopularProduct } from '@/features/hotitems/apis/hotItemsApi'

interface CategoryData {
  products: PopularProduct[]
  page: number
  totalPages: number
  loading: boolean
  error: string | null
}

interface CategorySectionProps {
  categoryLabel: string
  categoryData: CategoryData | undefined
  onProductClick: (productId: string) => void
  onToggleLike: (productId: string) => void
  onPageChange: (page: number) => void
  isLoggedIn?: boolean
}

export default function CategorySection({
  categoryLabel,
  categoryData,
  onProductClick,
  onToggleLike,
  onPageChange,
  isLoggedIn = true,
}: CategorySectionProps) {
  return (
    <div css={sectionStyle}>
      {/* 카테고리명 표시 */}
      <h3 css={categoryNameStyle}>{categoryLabel}</h3>

      {categoryData?.error && <div css={errorStyle}>{categoryData.error}</div>}

      {categoryData?.products && categoryData.products.length > 0 ? (
        <ProductSection
          products={categoryData.products}
          loading={categoryData.loading}
          page={categoryData.page}
          totalPages={categoryData.totalPages}
          onProductClick={onProductClick}
          onToggleLike={onToggleLike}
          onPageChange={onPageChange}
          isLoggedIn={isLoggedIn}
        />
      ) : categoryData?.loading ? (
        <div css={loadingPlaceholderStyle}>
          <div css={loadingSpinnerStyle}></div>
          <p>상품을 불러오는 중...</p>
        </div>
      ) : null}
    </div>
  )
}

const sectionStyle = css`
  margin-bottom: 80px; /* 카테고리 섹션 간 간격 증가 */
  padding: 30px 0; /* 상하 패딩 증가 */
`

const categoryNameStyle = css`
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 50px 0 20px 0; /* 상단 여백 40px 추가 */
  text-align: center;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: -8px;
    left: 50%;
    transform: translateX(-50%);
    width: 30px;
    height: 2px;
    background: #333;
  }
`

const errorStyle = css`
  text-align: center;
  padding: 40px;
  font-size: 16px;
  color: #e03131;
`

const loadingPlaceholderStyle = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  min-height: 400px;

  p {
    margin-top: 16px;
    font-size: 16px;
    color: #666;
  }
`

const loadingSpinnerStyle = css`
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #333;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
`
