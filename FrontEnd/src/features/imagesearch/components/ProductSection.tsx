/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import ProductCard from '@/common/components/ProductCard'
import type { Product } from '@/common/components/ProductCard'

type ProductSectionProps = {
  title: string
  products: Product[]
  onProductClick: (productId: string) => void
}

export default function ProductSection({ 
  title, 
  products,
  onProductClick
}: ProductSectionProps) {
  return (
    <div css={containerStyle}>
      <h2 css={titleStyle}>{title}</h2>
      <div css={productsGridStyle}>
        {products.map((product) => (
          <ProductCard
            key={product.productId}
            product={product}
            onClick={onProductClick}
          />
        ))}
      </div>
    </div>
  )
}

const containerStyle = css`
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
  border-right: 1px solid #e9ecef;
  
  &:last-child {
    border-right: none;
  }
`

const titleStyle = css`
  font-size: 18px;
  font-weight: 700;
  color: #212529;
  margin: 0;
  padding: 24px 24px 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  letter-spacing: -0.3px;
`

const productsGridStyle = css`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 20px;
  padding: 24px;
  overflow-y: auto;
  flex: 1;
  min-height: 400px;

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
