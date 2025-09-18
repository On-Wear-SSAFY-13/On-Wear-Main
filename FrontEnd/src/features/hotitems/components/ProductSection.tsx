/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from '@/common/components/ProductCard'
import type { PopularProduct } from '@/features/hotitems/apis/hotItemsApi'

interface ProductSectionProps {
  products: PopularProduct[]
  loading: boolean
  page: number
  totalPages: number
  onProductClick: (productId: string) => void
  onToggleLike: (productId: string) => void
  onPageChange: (page: number) => void
  isLoggedIn?: boolean
}

export default function ProductSection({
  products,
  loading,
  page,
  totalPages,
  onProductClick,
  onToggleLike,
  onPageChange,
  isLoggedIn = true,
}: ProductSectionProps) {
  return (
    <div css={productSectionStyle}>
      {/* 왼쪽 화살표 */}
      {totalPages > 1 && (
        <button
          css={sidePaginationButtonStyle}
          onClick={() => {
            // 무한 스크롤: 첫 페이지에서 마지막 페이지로
            const prevPage = page === 0 ? totalPages - 1 : page - 1
            onPageChange(prevPage)
          }}
          disabled={loading}
        >
          <ChevronLeft size={24} />
        </button>
      )}

      {/* 상품 그리드 */}
      <div css={productGridStyle}>
        {products.map((product) => (
          <ProductCard
            key={product.productId}
            product={{
              productId: product.productId,
              productName: product.productName,
              productBrand: product.productBrand,
              productPrice: product.productPrice,
              productImageUrl: product.productImageUrl,
              productUrl: product.productUrl,
              styleList: product.styleList,
              liked: isLoggedIn ? product.liked : false,
            }}
            onClick={onProductClick}
            onToggleLike={onToggleLike}
          />
        ))}
        {loading && (
          <div css={loadingOverlayStyle}>
            <div css={loadingSpinnerStyle}></div>
          </div>
        )}
      </div>

      {/* 오른쪽 화살표 */}
      {totalPages > 1 && (
        <button
          css={sidePaginationButtonStyle}
          onClick={() => {
            // 무한 스크롤: 마지막 페이지에서 첫 페이지로
            const nextPage = page >= totalPages - 1 ? 0 : page + 1
            onPageChange(nextPage)
          }}
          disabled={loading}
        >
          <ChevronRight size={24} />
        </button>
      )}

      {/* 페이지 정보 */}
      {totalPages > 1 && (
        <div css={pageInfoContainerStyle}>
          <span css={pageInfoStyle}>
            {page + 1} / {totalPages}
          </span>
        </div>
      )}
    </div>
  )
}

const productSectionStyle = css`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0; /* 화살표 버튼과 상품 목록 사이 여백 제거 */

  /* 호버 시 화살표 버튼들이 나타나도록 */
  &:hover button:not(:disabled) {
    opacity: 1;
    transform: scale(1);
  }

  /* 비활성화된 버튼도 호버 시 나타나도록 */
  &:hover button:disabled {
    opacity: 0.3;
    transform: scale(0.8);
  }
`

const productGridStyle = css`
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 20px;
  flex: 1;
  min-height: 400px; /* 고정 높이로 레이아웃 안정화 */

  @media (max-width: 1200px) {
    grid-template-columns: repeat(4, 1fr);
    grid-template-rows: repeat(3, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(4, 1fr);
    gap: 16px;
  }

  @media (max-width: 480px) {
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: repeat(5, 1fr);
  }
`

const sidePaginationButtonStyle = css`
  width: 40px;
  height: 90px; /* 세로로 길게 */
  border: 2px solid #ddd;
  background: #fff;
  border-radius: 10px; /* 둥근 직사각형 */
  font-size: 20px;
  color: #333;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 1;
  position: relative;
  opacity: 0; /* 기본적으로 숨김 */
  transform: scale(0.8);

  &:hover:not(:disabled) {
    opacity: 1; /* 호버 시 나타남 */
    transform: scale(1.05);
    border-color: #333;
    background: #f5f5f5;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  &:disabled {
    opacity: 0; /* 비활성화 상태에서도 기본적으로 숨김 */
    cursor: not-allowed;
    background: #f9f9f9;
    transform: scale(0.8);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  }

  /* 비활성화된 버튼도 호버 시 나타나도록 */
  &:disabled:hover {
    opacity: 0.3; /* 호버 시에만 반투명하게 표시 */
    transform: scale(0.8);
  }

  @media (max-width: 768px) {
    width: 40px;
    height: 60px; /* 모바일에서도 세로로 길게 */
    font-size: 16px;
  }
`

const pageInfoContainerStyle = css`
  position: absolute;
  bottom: -45px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(255, 255, 255, 0.9);
  padding: 8px 16px;
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`

const pageInfoStyle = css`
  font-size: 14px;
  color: #666;
  font-weight: 500;
  white-space: nowrap;
`

const loadingOverlayStyle = css`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
  border-radius: 8px;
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
