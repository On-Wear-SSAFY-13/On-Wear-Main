/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import MainMenu from '@/features/main/components/MainMenu'
import ProductList from '@/features/main/components/ProductList'

export default function MainPage() {
  return (
    <main css={pageStyle}>
      <header css={headerContainerStyle}>
        <div>
          <MainMenu />
        </div>
      </header>

      <section css={contentSectionStyle}>
        <ProductList category="upper" />
      </section>
    </main>
  )
}

const pageStyle = css`
  display: flex;
  flex-direction: column;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0;
  overflow: hidden;
`

const headerContainerStyle = css`
  position: sticky;
  top: 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);\
  padding: 0px 0;
`

const contentSectionStyle = css`
  padding: 10px;
`
