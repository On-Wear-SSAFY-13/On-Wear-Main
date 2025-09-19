/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
// import MainMenu from '@/features/main/components/MainMenu'
import ProductList from '@/features/main/components/ProductList'
import MainBanner from '@/features/main/components/MainBanner'

export default function MainPage() {
  return (
    <>
      <MainBanner />
      <section css={contentSectionStyle}>
        <ProductList category="upper" />
      </section>
    </>
  )
}

const contentSectionStyle = css`
  padding: 0 24px 24px;
`
