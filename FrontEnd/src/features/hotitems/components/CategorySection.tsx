/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import ProductSection from '@/features/hotitems/components/ProductSection'
import ProductCardSkeleton from '@/common/components/ProductCardSkeleton'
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
        <div css={productGridStyle}>
          {Array(10)
            .fill(null)
            .map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
        </div>
      ) : null}
    </div>
  )
}

const sectionStyle = css`
  margin-bottom: 60px; /* 카테고리 섹션 간 간격 증가 */
  padding: 10px 0; /* 상하 패딩 증가 */
`

const categoryNameStyle = css`
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0px 0 20px 0;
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

const productGridStyle = css`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 20px;
  padding: 20px 0;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(4, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  @media (max-width: 480px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
`
