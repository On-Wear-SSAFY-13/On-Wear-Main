/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
// import MainMenu from '@/features/main/components/MainMenu'
import ProductList from '@/features/main/components/ProductList'
import MainBanner from '@/features/main/components/MainBanner'
import NeedLoginToast from '@/common/components/NeedLoginToast'

export default function MainPage() {
  const location = useLocation()
  const [showLoginToast, setShowLoginToast] = useState(false)

  // 네비게이션 상태에서 로그인 토스트 표시 여부 확인
  useEffect(() => {
    if (location.state && location.state.showLoginToast) {
      setShowLoginToast(true)
      // 상태 정리를 위해 히스토리에서 state 제거
      window.history.replaceState({}, document.title)
    }
  }, [location.state])

  return (
    <>
      <MainBanner />
      <section css={contentSectionStyle}>
        <ProductList category="upper" />
      </section>

      {/* 로그인 필요 토스트 */}
      <NeedLoginToast
        show={showLoginToast}
        onClose={() => setShowLoginToast(false)}
        message="로그인이 필요한 서비스입니다."
      />
    </>
  )
}

const contentSectionStyle = css`
  padding: 0 24px 24px;
`
