/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import MainMenu from '@/features/main/components/MainMenu'
import Categories from '@/features/main/components/Categories'
import CategoryDetail from './components/CategoryDetail'

export default function MainPage() {
  return (
    <main css={[pageStyle]}>
      <section>
        <MainMenu />
      </section>

      <div>
        <Categories />
      </div>

      <section>
        <CategoryDetail />
      </section>
    </main>
  )
}
const pageStyle = css`
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 0 48px;
`
// const containerStyle = css`
//   overflow:auto;
//   scroll-snap-type: y mandatory;
// `

// const scrollAreaStyle = css`
//   scroll-snap-align: start;
// `
