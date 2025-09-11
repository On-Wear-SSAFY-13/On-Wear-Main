/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState } from 'react'
import ClothesDetailModal from '@/common/clothes_detail/pages/ClothesDetailModal'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'

type CategoryDetailProps = {
  category?: string
  clothes?: ClothesData[]
}

export default function CategoryDetail({
  category = '전체',
  clothes = [],
}: CategoryDetailProps) {
  const [selectedClothes, setSelectedClothes] = useState<ClothesData | null>(
    null,
  )
  const [liked, setLiked] = useState(false)

  const handleCardClick = (clothes: ClothesData) => {
    setSelectedClothes(clothes)
  }

  const handleCloseModal = () => {
    setSelectedClothes(null)
  }

  const handleToggleLike = () => {
    setLiked(!liked)
  }

  const handleTryOn = () => {
    console.log('체험하기 클릭:', selectedClothes?.name)
  }

  return (
    <div css={containerStyle}>
      <h3 css={titleStyle}>{category} 카테고리</h3>

      <div css={gridStyle}>
        {clothes.map((clothesItem) => (
          <div
            key={clothesItem.id}
            css={cardStyle}
            onClick={() => handleCardClick(clothesItem)}
          >
            {/* 이미지 */}
            <div css={imageContainerStyle}>
              <img
                src={clothesItem.imageUrl}
                alt={clothesItem.name}
                css={imageStyle}
              />
            </div>

            {/* 정보 */}
            <div>
              <div css={brandStyle}>{clothesItem.brand}</div>
              <div css={nameStyle}>{clothesItem.name}</div>
              <div css={priceStyle}>₩{clothesItem.price.toLocaleString()}</div>
            </div>
          </div>
        ))}
      </div>

      {/* 의류 상세 모달 */}
      {selectedClothes && (
        <ClothesDetailModal
          open={true}
          onClose={handleCloseModal}
          data={{
            id: selectedClothes.id,
            brand: selectedClothes.brand,
            name: selectedClothes.name,
            price: selectedClothes.price,
            productUrl: selectedClothes.productUrl || 'https://musinsa',
            tags: selectedClothes.tags,
            imageUrl: selectedClothes.imageUrl,
          }}
          liked={liked}
          onToggleLike={handleToggleLike}
          onTryOn={handleTryOn}
        />
      )}
    </div>
  )
}

const containerStyle = css`
  padding: 16px;
  margin-top: 16px;
`

const titleStyle = css`
  margin-bottom: 16px;
  font-size: 1.1em;
`

const gridStyle = css`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
`

const cardStyle = css`
  border: 1px solid #ddd;
  padding: 12px;
  cursor: pointer;
`

const imageContainerStyle = css`
  width: 100%;
  height: 150px;
  margin-bottom: 8px;
  background-color: #f5f5f5;
`

const imageStyle = css`
  width: 100%;
  height: 100%;
  object-fit: cover;
`

const brandStyle = css`
  font-size: 0.8em;
  color: #666;
  margin-bottom: 4px;
`

const nameStyle = css`
  font-size: 0.9em;
  font-weight: 500;
  margin-bottom: 4px;
`

const priceStyle = css`
  font-size: 1em;
  font-weight: 600;
  color: #333;
`
