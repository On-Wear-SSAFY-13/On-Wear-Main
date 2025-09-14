/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useNavigate } from 'react-router-dom'

type MenuItem = {
  id: string
  label: string
}

const defaultMenus: MenuItem[] = [
  {
    id: 'HotItems',
    label: 'Hot Items',
  },
  {
    id: 'mypage',
    label: 'My Page',
  },
  {
    id: 'recommend',
    label: 'Recommendation',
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
        </article>
      ))}
    </section>
  )
}

const containerStyle = css`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
  padding: 60px 24px 70px;
`

const cardStyle = css`
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  height: 260px;
  cursor: pointer;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  transition:
    transform 160ms ease,
    box-shadow 160ms ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
  }
`

// const imageStyle = (url: string) => css`
//   position: absolute;
//   inset: 0;
//   background: url(${url}) center/cover no-repeat;
//   filter: brightness(0.85);
// `

const titleStyle = css`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 800;
  font-size: 28px;
  letter-spacing: 0.3px;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
`
