/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import ProductCard, { type Product } from '@/common/components/ProductCard'

type ProductSectionsProps = {
  uppers: Product[]
  lowers: Product[]
  onProductClick: (productId: string) => void
  onToggleLike: (productId: string, section: 'tops' | 'bottoms') => void
}

export default function ProductSections({
  uppers: tops,
  lowers: bottoms,
  onProductClick,
  onToggleLike,
}: ProductSectionsProps) {
  return (
    <div css={containerStyle}>
      <div css={sectionContainerStyle}>
        <div css={sectionHeaderStyle}>
          <h2 css={sectionTitleStyle}>상의</h2>
        </div>
        <div css={sectionBodyStyle}>
          <div css={productsGridStyle}>
            {tops.map((product) => (
              <ProductCard
                key={product.productId}
                product={product}
                onClick={onProductClick}
                onToggleLike={(id) => onToggleLike(id, 'tops')}
              />
            ))}
          </div>
        </div>
      </div>

      <div css={sectionContainerStyle}>
        <div css={sectionHeaderStyle}>
          <h2 css={sectionTitleStyle}>하의</h2>
        </div>
        <div css={sectionBodyStyle}>
          <div css={productsGridStyle}>
            {bottoms.map((product) => (
              <ProductCard
                key={product.productId}
                product={product}
                onClick={onProductClick}
                onToggleLike={(id) => onToggleLike(id, 'bottoms')}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const containerStyle = css`
  display: flex;
  flex-direction: row;
  gap: 24px;
  height: 100%;
  //   overflow: hidden;
`

const sectionContainerStyle = css`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  height: 100%;
  max-width: 50%;
  background: #fff;
  border-right: 1px solid #e9ecef;

  &:last-of-type {
    border-right: none;
  }
`

const sectionTitleStyle = css`
  font-size: 18px;
  font-weight: 700;
  color: #212529;
  margin: 0;
  letter-spacing: -0.3px;
`

const sectionHeaderStyle = css`
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 16px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
`

const sectionBodyStyle = css`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px;
  height: 100%;
`

const productsGridStyle = css`
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  flex: 1;
  min-height: 400px;
  max-width: 100%;
  overflow-y: auto;
`
