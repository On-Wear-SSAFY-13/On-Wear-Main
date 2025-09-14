/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState } from 'react'

type Category = {
  id: string
  label: string
}

const defaultCategories: Category[] = [
  {
    id: 'top',
    label: 'Top',
  },
  {
    id: 'bottom',
    label: 'Bottom',
  },
  {
    id: 'outer',
    label: 'Outer',
  },
  {
    id: 'pants',
    label: 'Pants',
  },
  {
    id: 'hot',
    label: 'Hot',
  },
  {
    id: 'season',
    label: 'Season',
  },
]

type Props = {
  categories?: Category[]
  onSelect?: (id: string) => void
}

export default function Categories({
  categories = defaultCategories,
  onSelect,
}: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const handleClick = (id: string) => {
    setSelectedId(id)
    onSelect?.(id)
  }

  return (
    <section css={containerStyle}>
      {categories.map((cat) => {
        const selected = selectedId === cat.id
        return (
          <button
            key={cat.id}
            css={itemStyle(selected)}
            onClick={() => handleClick(cat.id)}
            type="button"
          >
            <div css={iconWrapperStyle(selected)}>
              {/* <img src={cat.imageUrl} alt={cat.label} css={imageStyle} /> */}
            </div>
            <span css={labelStyle}>{cat.label}</span>
          </button>
        )
      })}
    </section>
  )
}

const containerStyle = css`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 50px;
  padding: 40px 20px 12px;
  flex-wrap: wrap;
`

const itemStyle = (selected: boolean) => css`
  appearance: none;
  background: transparent;
  border: 0;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
  transition:
    transform 160ms ease,
    opacity 160ms ease;
  opacity: ${selected ? 1 : 0.6};

  &:hover {
    transform: translateY(-2px) scale(1.02);
    opacity: 1;
  }

  &:focus-visible {
    outline: 2px solid rgba(0, 0, 0, 0.3);
    outline-offset: 3px;
    border-radius: 8px;
  }
`

const iconWrapperStyle = (selected: boolean) => css`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  padding: 8px;
  overflow: hidden;
  display: grid;
  place-items: center;
  transition:
    transform 160ms ease,
    box-shadow 160ms ease;
  font-weight: 400;

  ${selected &&
  css`
    transform: scale(1.05);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  `}
`

// const imageStyle = css`
//   width: 100%;
//   height: 100%;
//   object-fit: cover;
//   border-radius: 50%;
// `

const labelStyle = css`
  font-weight: 800;
  font-size: 12px;
  color: #333;
`
