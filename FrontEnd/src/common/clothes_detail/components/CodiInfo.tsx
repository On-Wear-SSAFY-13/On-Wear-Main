/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'

type CodiDetailProps = {
  brand?: string
  name?: string
  price?: number
  productUrl?: string
  tags?: string[]
  liked: boolean
  onToggleLike: () => void
  onTryOn: () => void
}

function formatPrice(num: number) {
  return num.toLocaleString('ko-KR')
}

export default function CodiDetail({
  brand = '브랜드명',
  name = '코디 아이템',
  price = 0,
  productUrl = '#',
  tags = [],
  liked,
  onToggleLike,
  onTryOn,
}: CodiDetailProps) {
  return (
    <div css={codiInfoStyle}>
      <hr css={firstDividerStyle} />
      <div css={metaStyle}>
        <div css={rowStyle}>
          <span css={labelStyle}>브랜드명</span>
          <span css={textStyle}>{brand}</span>
        </div>
        <div css={rowStyle}>
          <span css={labelStyle}>제품명</span>
          <span css={textStyle}>{name}</span>
        </div>
        <div css={rowStyle}>
          <span css={labelStyle}>가격</span>
          <span css={priceStyle}>₩ {formatPrice(price)}</span>
        </div>
        <div css={rowStyle}>
          <span css={labelStyle}>URL</span>
          <a css={linkStyle} href={productUrl} target="_blank" rel="noreferrer">
            {productUrl}
          </a>
        </div>
      </div>

      <hr css={dividerStyle} />

      {/* 하단 영역 - 태그와 액션 버튼을 함께 배치 */}
      <div css={bottomSectionStyle}>
        {/* 태그 섹션 */}
        {tags && tags.length > 0 && (
          <div css={tagsSectionStyle}>
            <span css={labelStyle}>태그</span>
            <div css={tagsContainerStyle}>
              {tags.map((tag, index) => (
                <span key={index} css={tagStyle}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        <hr css={dividerStyle} />

        {/* 액션 버튼들 */}
        <div css={actionsStyle}>
          <button
            css={[
              actionButtonStyle,
              likeButtonStyle,
              liked && likedButtonStyle,
            ]}
            onClick={onToggleLike}
          >
            {liked ? '❤️' : '🩶'} {liked ? '찜하기 취소' : '찜하기'}
          </button>
          <button css={[actionButtonStyle, tryOnButtonStyle]} onClick={onTryOn}>
            시착해보기
          </button>
        </div>
      </div>
    </div>
  )
}

const codiInfoStyle = css`
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  justify-content: space-between;
`

const firstDividerStyle = css`
  border: none;
  height: 1px;
  background: #e9ecef;
  margin-right: 20px;
`

const dividerStyle = css`
  border: none;
  height: 1px;
  background: #e9ecef;
  margin: 0;
`

const metaStyle = css`
  display: flex;
  flex-direction: column;
  gap: 12px;
`

const rowStyle = css`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
`

const labelStyle = css`
  font-weight: 600;
  color: #495057;
  min-width: 80px;
`

const textStyle = css`
  color: #212529;
  text-align: right;
  font-weight: 700;
  flex: 1;
`

const priceStyle = css`
  color: #000000ff;
  font-weight: 700;
  font-size: 1.1em;
`

const linkStyle = css`
  color: #2f74beff;
  text-decoration: none;
  word-break: break-all;
  text-align: right;
  flex: 1;

  &:hover {
    text-decoration: underline;
  }
`

const tagsSectionStyle = css`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const tagsContainerStyle = css`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
`

const tagStyle = css`
  background: #e3f2fd;
  color: #1976d2;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 0.85em;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  min-height: 28px;
  line-height: 1;
`

const bottomSectionStyle = css`
  margin-top: auto;
  padding-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`

const actionsStyle = css`
  display: flex;
  gap: 12px;
`

const actionButtonStyle = css`
  flex: 1;
  padding: 12px 16px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.95em;
`

const likeButtonStyle = css`
  background: #f8f9fa;
  color: #6c757d;
  border: 2px solid #e9ecef;

  &:hover {
    background: #e9ecef;
  }
`

const likedButtonStyle = css`
  background: #ffe6e6;
  color: #dc3545;
  border-color: #ffb3b3;
`

const tryOnButtonStyle = css`
  background: #1b7de7d0;
  color: white;

  &:hover {
    background: #0052aaff;
  }
`
