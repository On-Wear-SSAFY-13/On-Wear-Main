/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'

export type Product = {
  id: string
  name: string
  brand: string
  price: string
  image: string
}

type ProductCardProps = {
  product: Product
  onClick?: () => void
}

export default function ProductCard({ product, onClick }: ProductCardProps) {
  return (
    <div css={cardStyle} onClick={onClick}>
      <div css={imageContainerStyle}>
        <img 
          src={product.image} 
          alt={product.name}
          css={imageStyle}
        />
      </div>
      
      <div css={infoContainerStyle}>
        <div css={brandStyle}>{product.brand}</div>
        <div css={nameStyle}>{product.name}</div>
        <div css={priceStyle}>{product.price}</div>
      </div>
    </div>
  )
}

const cardStyle = css`
  background: #fff;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  margin: 8px;
  transition: transform 0.2s ease-in-out;
  cursor: pointer;

  &:hover {
    transform: translateY(-4px);
  }
`

const imageContainerStyle = css`
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: #f8f9fa;
`

const imageStyle = css`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  border-radius: 8px 8px 0 0;
`

const infoContainerStyle = css`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
  min-height: 90px;
`

const brandStyle = css`
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`

const nameStyle = css`
  font-size: 15px;
  font-weight: 600;
  color: #212529;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  min-height: 42px;
`

const priceStyle = css`
  font-size: 16px;
  font-weight: 700;
  color: #212529;
  margin-top: auto;
`
