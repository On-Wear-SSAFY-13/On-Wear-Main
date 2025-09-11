/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import ClothesImage from '@/common/clothes_detail/components/ClothesImage'
import ClothesInfo from '@/common/clothes_detail/components/ClothesInfo'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'

type ClothesDetailModalProps = {
  open: boolean
  onClose: () => void
  data: ClothesData
  liked: boolean
  onToggleLike: () => void
  onTryOn: () => void
}

export default function ClothesDetailModal({
  open,
  onClose,
  data,
  liked,
  onToggleLike,
  onTryOn,
}: ClothesDetailModalProps) {
  if (!open) return null

  return (
    <div css={backdropStyle} onClick={onClose}>
      <div css={containerStyle} onClick={(e) => e.stopPropagation()}>
        <button css={closeButtonStyle} onClick={onClose}>
          ✕
        </button>

        {/* 좌측: 이미지 */}
        <section css={leftSectionStyle}>
          <ClothesImage src={data.imageUrl} alt={data.name} />
        </section>

        {/* 우측: 정보 */}
        <section css={rightSectionStyle}>
          <ClothesInfo
            brand={data.brand}
            name={data.name}
            price={data.price}
            productUrl={data.productUrl}
            tags={data.tags}
            liked={liked}
            onToggleLike={onToggleLike}
            onTryOn={onTryOn}
          />
        </section>
      </div>
    </div>
  )
}

const backdropStyle = css`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 50;
`

const containerStyle = css`
  background: #fff;
  border-radius: 16px;
  max-width: 700px;
  width: 90%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  padding: 24px;
  position: relative;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`

const closeButtonStyle = css`
  position: absolute;
  top: 12px;
  right: 12px;
  border: none;
  background: transparent;
  font-size: 20px;
  cursor: pointer;
`

const leftSectionStyle = css`
  /* 좌측 섹션 스타일 */
`

const rightSectionStyle = css`
  /* 우측 섹션 스타일 */
`
