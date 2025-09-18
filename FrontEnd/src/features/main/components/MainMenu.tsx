/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useNavigate } from 'react-router-dom'

type MenuItem = {
  id: string
  label: string
  description: string
}

const defaultMenus: MenuItem[] = [
  {
    id: 'HotItems',
    label: 'Hot Items',
    description: '요즘 가장 인기 있는 카테고리별 아이템을 확인해요',
  },
  {
    id: 'mypage',
    label: 'My Page',
    description: '내 마네킹, 찜, 코디를 관리하고 시도해봐요',
  },
  {
    id: 'recommend',
    label: 'Recommendation',
    description: '취향 기반 맞춤 추천 아이템을 만나보세요',
  },
]

export default function MainMenu() {
  const navigate = useNavigate()

  return (
    <section css={containerStyle}>
      {defaultMenus.map((menu) => (
        <article
          key={menu.id}
          css={cardStyle}
          onClick={() => navigate(`/${menu.id}`)}
          aria-label={menu.label}
        >
          <div />
          <div css={titleStyle}>{menu.label}</div>
          <div css={overlayStyle} className="overlay" aria-hidden>
            <div css={overlayTextStyle}>{menu.description}</div>
          </div>
        </article>
      ))}
    </section>
  )
}

const containerStyle = css`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
  padding: 20px 12px 50px;
`

const cardStyle = css`
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  height: 200px;
  width: 100%;
  cursor: pointer;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition:
    transform 160ms ease,
    box-shadow 160ms ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
  }

  &:hover > .overlay,
  &:focus-visible > .overlay {
    opacity: 1;
  }
`

const titleStyle = css`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: black;
  font-weight: 800;
  font-size: 28px;
  letter-spacing: 0.3px;
`

const overlayStyle = css`
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  opacity: 0;
  transition: opacity 160ms ease;
  pointer-events: none;
`

const overlayTextStyle = css`
  color: #f1f3f5;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
  text-align: center;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  max-width: 85%;
`
