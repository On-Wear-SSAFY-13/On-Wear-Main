/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'

type CodiImagesProps = {
  src?: string
  alt?: string
}

export default function CodiImages({ src, alt }: CodiImagesProps) {
  return (
    <div css={imageContainerStyle}>
      <img src={src} alt={alt || '코디 이미지'} css={imageStyle} />
    </div>
  )
}

const imageContainerStyle = css`
  width: 100%;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  border-radius: 12px;
  overflow: hidden;
`

const imageStyle = css`
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
`
