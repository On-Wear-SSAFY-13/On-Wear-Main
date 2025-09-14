/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState, useEffect } from 'react'
import MainMenu from '@/features/main/components/MainMenu'
import Categories from '@/features/main/components/Categories'
import ProductList from '@/features/main/components/ProductList'

export default function MainPage() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [isMenuVisible, setIsMenuVisible] = useState(true)
  const [isTransitioning, setIsTransitioning] = useState(false)
  // const [lastScrollY, setLastScrollY] = useState(0)

  // 스크롤 이벤트 리스너
  useEffect(() => {
    const threshold = 100 // 원하는 픽셀 값

    const handleWheel = (e: WheelEvent) => {
      // 위로 스크롤: deltaY < 0
      if (e.deltaY < 0 && activeCategory) {
        // 현재 위치가 threshold보다 위일 때만 실행
        if (window.scrollY < threshold) {
          handleBackToMain()
        }
      }
    }

    window.addEventListener('wheel', handleWheel, { passive: true })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [activeCategory])

  const handleCategorySelect = (category: string) => {
    if (isTransitioning) return // 중복 클릭 방지

    setIsTransitioning(true)
    setActiveCategory(category)

    // 애니메이션 타이밍에 맞춰 메뉴 숨김
    setTimeout(() => {
      setIsMenuVisible(false)
      setIsTransitioning(false)
    }, 300)
  }

  const handleBackToMain = () => {
    if (isTransitioning) return

    setIsTransitioning(true)
    setActiveCategory(null)

    // 애니메이션 완료 후 메뉴 표시
    setTimeout(() => {
      setIsMenuVisible(true)
      setIsTransitioning(false)
    }, 300)
  }

  return (
    <main css={pageStyle}>
      <header css={headerContainerStyle}>
        <div css={mainMenuWrapperStyle(isMenuVisible)}>
          <MainMenu />
        </div>

        <div css={categoriesWrapperStyle(activeCategory)}>
          <Categories onSelect={handleCategorySelect} />
        </div>
      </header>

      {activeCategory && (
        <section css={productSectionStyle(isTransitioning)}>
          <div css={productHeaderStyle}>
            <h2 css={categoryTitleStyle}>
              {activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}{' '}
              상품
            </h2>
          </div>

          <ProductList category={activeCategory} />
        </section>
      )}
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

// Header Container with Sticky Behavior
const headerContainerStyle = css`
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
`

// Main Menu Wrapper with Collapse Animation
const mainMenuWrapperStyle = (isVisible: boolean) => css`
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  transform: ${isVisible ? 'translateY(0)' : 'translateY(-100%)'};
  opacity: ${isVisible ? '1' : '0'};
  height: ${isVisible ? 'auto' : '0'};
  overflow: hidden;
  pointer-events: ${isVisible ? 'auto' : 'none'};
`

// Categories Wrapper with Sticky Transition
const categoriesWrapperStyle = (activeCategory: string | null) => css`
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  transform: ${activeCategory ? 'translateY(-10px)' : 'translateY(0)'};
  background: ${activeCategory ? 'rgba(255, 255, 255, 0.98)' : 'transparent'};
  border-radius: ${activeCategory ? '0 0 16px 16px' : '0'};
  box-shadow: ${activeCategory ? '0 4px 20px rgba(0, 0, 0, 0.1)' : 'none'};
`

// Product Section with Slide-in Animation
const productSectionStyle = (isTransitioning: boolean) => css`
  padding: 40px 20px;
  animation: slideInUp 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  opacity: ${isTransitioning ? '0' : '1'};
  transform: ${isTransitioning ? 'translateY(20px)' : 'translateY(0)'};

  @keyframes slideInUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`

// Product Header Styles
const productHeaderStyle = css`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 32px;
  padding: 0 20px;
`

const categoryTitleStyle = css`
  font-size: 28px;
  font-weight: 800;
  color: #333;
  margin: 0;
`
