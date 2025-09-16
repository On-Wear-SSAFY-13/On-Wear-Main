import { useRef, useEffect, useState, useMemo, useCallback } from 'react'
import styled from '@emotion/styled'
import { gsap } from 'gsap'
import { Observer } from 'gsap/Observer'

gsap.registerPlugin(Observer)

import {
  type ClothingItem,
  type CodiClothingItem,
} from '@/features/mypage/types'

interface HybridScrollGridProps {
  items: ClothingItem[] | CodiClothingItem[]
  activeTab: 'wishlist' | 'mycodi'
  activeCategory: '전체' | '상의' | '하의'
  className?: string
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  isSelectionMode?: boolean
  selectedItems?: { upperId?: string; lowerId?: string }
  onItemSelect?: (itemId: string, itemType: string) => void
}

const HybridScrollGrid = ({
  items,
  activeTab,
  activeCategory,
  className,
  isLoading = false,
  error = null,
  onRetry,
  isSelectionMode = false,
  selectedItems = {},
  onItemSelect,
}: HybridScrollGridProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const pageInfoRef = useRef<HTMLDivElement>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [isAnimating, setIsAnimating] = useState(false)
  const pageInfoTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const itemsPerPage = 8

  // 카테고리별 필터링
  const filteredItems = useMemo(() => {
    if (activeCategory === '전체') {
      return items
    }

    return items.filter((item) => {
      if (activeCategory === '상의') return item.type === 'top'
      if (activeCategory === '하의') return item.type === 'bottom'
      return false
    })
  }, [items, activeCategory])

  // 페이지별로 그룹화 (클라이언트 사이드 페이지네이션)
  const pages = useMemo(() => {
    const pageGroups = []

    // API에서 받은 데이터가 적은 경우를 고려해서 더 유연하게 처리
    const totalItems = filteredItems.length
    const maxPages = Math.min(Math.ceil(totalItems / itemsPerPage) || 1, 10) // 최대 10페이지

    for (let i = 0; i < maxPages; i++) {
      const startIndex = i * itemsPerPage
      const endIndex = startIndex + itemsPerPage
      const pageItems = filteredItems.slice(startIndex, endIndex)

      if (pageItems.length > 0) {
        pageGroups.push(pageItems)
      } else if (i === 0 && filteredItems.length === 0) {
        // 빈 페이지라도 첫 번째는 추가
        pageGroups.push([])
      }
    }

    return pageGroups
  }, [filteredItems, itemsPerPage])

  const totalPages = pages.length || 1

  // PageInfo 자동 숨김 함수
  const showPageInfoTemporarily = useCallback(() => {
    const pageInfo = pageInfoRef.current
    if (!pageInfo) return

    // 이전 타이머가 있으면 클리어
    if (pageInfoTimeoutRef.current) {
      clearTimeout(pageInfoTimeoutRef.current)
    }

    // PageInfo 즉시 표시 (fadein)
    gsap.to(pageInfo, {
      autoAlpha: 1,
      duration: 0.3,
      ease: 'power2.out',
    })

    // 2초 후 fadeout 애니메이션으로 숨기기
    pageInfoTimeoutRef.current = setTimeout(() => {
      gsap.to(pageInfo, {
        autoAlpha: 0,
        duration: 0.5,
        ease: 'power2.inOut',
      })
    }, 2000)
  }, [])

  // 페이지 이동 함수
  const goToPage = useCallback(
    (pageNumber: number) => {
      if (isAnimating || pageNumber === currentPage) return

      const previousPage = currentPage
      setIsAnimating(true)
      // 즉시 페이지 상태 업데이트
      setCurrentPage(pageNumber)
      // PageInfo 임시 표시
      showPageInfoTemporarily()

      const container = containerRef.current
      if (!container) return

      // 이전 페이지 숨기기
      const allPages = container.querySelectorAll('.page-section')
      allPages.forEach((page, index) => {
        if (index === previousPage - 1) {
          gsap.to(page, {
            autoAlpha: 0,
            duration: 0.5,
            ease: 'power2.inOut',
          })
        }
      })

      // 새 페이지 보이기
      const targetPage = container.querySelector(
        `.page-section:nth-child(${pageNumber})`,
      )
      if (targetPage) {
        gsap.fromTo(
          targetPage,
          { autoAlpha: 0, y: 50 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out',
            delay: 0.2,
            onComplete: () => {
              setIsAnimating(false)
            },
          },
        )
      }
    },
    [isAnimating, currentPage, showPageInfoTemporarily],
  )

  // 다음/이전 페이지로 이동
  const nextPage = useCallback(() => {
    const next = currentPage >= totalPages ? 1 : currentPage + 1
    goToPage(next)
  }, [currentPage, totalPages, goToPage])

  const prevPage = useCallback(() => {
    const prev = currentPage <= 1 ? totalPages : currentPage - 1
    goToPage(prev)
  }, [currentPage, totalPages, goToPage])

  // GSAP Observer로 스크롤 감지
  useEffect(() => {
    if (totalPages <= 1) return

    const observer = Observer.create({
      target: window,
      type: 'wheel,touch,pointer',
      wheelSpeed: -1,
      onDown: () => !isAnimating && prevPage(),
      onUp: () => !isAnimating && nextPage(),
      tolerance: 10,
      preventDefault: true,
    })

    return () => observer.kill()
  }, [currentPage, totalPages, isAnimating, prevPage, nextPage])

  // 초기 설정
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // 모든 페이지 숨기고 첫 번째 페이지만 보이기
    const allPages = container.querySelectorAll('.page-section')
    allPages.forEach((page, index) => {
      gsap.set(page, {
        autoAlpha: index === 0 ? 1 : 0,
        y: 0,
      })
    })

    setCurrentPage(1)
  }, [pages])

  // 탭/카테고리 변경 시 첫 페이지로 이동
  useEffect(() => {
    if (totalPages > 0) {
      setCurrentPage(1)
      const container = containerRef.current
      if (container) {
        const allPages = container.querySelectorAll('.page-section')
        allPages.forEach((page, index) => {
          gsap.set(page, {
            autoAlpha: index === 0 ? 1 : 0,
            y: 0,
          })
        })
      }
    }
  }, [activeTab, activeCategory, totalPages])

  // PageInfo 초기 상태 설정
  useEffect(() => {
    const pageInfo = pageInfoRef.current
    if (pageInfo) {
      // 초기에는 보이도록 설정
      gsap.set(pageInfo, { autoAlpha: 1 })
    }
  }, [])

  // 컴포넌트 언마운트 시 타이머 정리
  useEffect(() => {
    return () => {
      if (pageInfoTimeoutRef.current) {
        clearTimeout(pageInfoTimeoutRef.current)
      }
    }
  }, [])

  // 로딩 상태 처리
  if (isLoading) {
    return (
      <LoadingState>
        <LoadingSpinner />
        <LoadingMessage>찜목록을 불러오는 중...</LoadingMessage>
      </LoadingState>
    )
  }

  // 에러 상태 처리
  if (error) {
    return (
      <ErrorState>
        <ErrorMessage>{error}</ErrorMessage>
        {onRetry && <RetryButton onClick={onRetry}>다시 시도</RetryButton>}
      </ErrorState>
    )
  }

  // 빈 상태 처리
  if (filteredItems.length === 0) {
    return (
      <EmptyState>
        <EmptyMessage>
          {activeTab === 'wishlist'
            ? '찜 목록이 비어있습니다'
            : '내 코디 목록이 비어있습니다'}
        </EmptyMessage>
        <EmptySubMessage>아이템을 추가해보세요!</EmptySubMessage>
      </EmptyState>
    )
  }

  return (
    <HybridContainer className={className} ref={containerRef}>
      {pages.map((pageItems, pageIndex) => (
        <PageSection
          key={`page-${pageIndex}-${activeTab}-${activeCategory}`}
          className="page-section"
        >
          <ProductGrid>
            {pageItems.map((item, itemIndex) => {
              // 코디 아이템인지 확인 (TypeScript 타입 가드)
              const isCodiItem =
                'coordinationId' in item && item.coordinationId !== undefined
              const codiItem = isCodiItem ? (item as CodiClothingItem) : null

              return (
                <ClothingItemCard key={`${item.id}-${pageIndex}-${itemIndex}`}>
                  {/* 체크박스 (찜목록에서 선택 모드일 때만 표시) */}
                  {activeTab === 'wishlist' && isSelectionMode && (
                    <CheckboxContainer>
                      <Checkbox
                        type="checkbox"
                        checked={
                          (item.type === 'top' &&
                            selectedItems.upperId === item.id) ||
                          (item.type === 'bottom' &&
                            selectedItems.lowerId === item.id)
                        }
                        onChange={() => onItemSelect?.(item.id, item.type)}
                      />
                    </CheckboxContainer>
                  )}

                  {codiItem?.isFullCoordination ? (
                    // 전체 코디 (상의 + 하의): 이미지를 절반씩 나눠서 표시
                    <SplitCoordinationImage>
                      <UpperHalf
                        style={{
                          backgroundImage: `url(${codiItem.upperImage})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center bottom', // 상의 이미지의 하단 부분 표시
                          backgroundRepeat: 'no-repeat',
                        }}
                      />
                      <LowerHalf
                        style={{
                          backgroundImage: `url(${codiItem.lowerImage})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center top', // 하의 이미지의 상단 부분 표시
                          backgroundRepeat: 'no-repeat',
                        }}
                      />
                    </SplitCoordinationImage>
                  ) : (
                    // 단일 상품 또는 찜목록: 기존과 동일한 방식
                    <ClothingImage
                      style={{
                        backgroundImage: `url(${item.image})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                      }}
                    />
                  )}
                </ClothingItemCard>
              )
            })}
          </ProductGrid>
        </PageSection>
      ))}

      {/* 우측 페이지 네비게이션 */}
      {totalPages > 1 && (
        <PageSidebar>
          {Array.from({ length: totalPages }, (_, i) => (
            <PageIndicatorBar
              key={i + 1}
              $isActive={currentPage === i + 1}
              onClick={() => goToPage(i + 1)}
              disabled={isAnimating}
            />
          ))}
        </PageSidebar>
      )}

      {/* 하단 페이지 정보 */}
      <PageInfo ref={pageInfoRef}>
        <PageText>
          {currentPage} / {totalPages} 페이지
        </PageText>
        <ItemsText>총 {filteredItems.length}개 상품</ItemsText>
      </PageInfo>
    </HybridContainer>
  )
}

// Styled Components
const HybridContainer = styled.div`
  position: relative;
  width: 100%;
  height: 100%; /* 부모 GridContainer의 전체 높이 사용 */
  overflow: visible; /* PageInfo가 보이도록 변경 */
  background: transparent; /* 부모 GridContainer의 배경색 사용 */
`

const PageSection = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
`

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(2, 1fr); /* 2행으로 고정 (8개 상품) */
  gap: 15px; /* 간격 증가 */
  padding: 100px 10px 50px 0; /* 상하 패딩을 50px로 동일하게 */
  max-width: 650px; /* 최대 너비 증가 */
  width: 100%;
  height: auto;
  align-items: center;
  justify-items: center;

  @media (max-width: 768px) {
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(3, 1fr); /* 3x3 그리드로 조정 */
    gap: 18px;
    padding: 45px 20px 45px 10px; /* 상하 패딩을 45px로 동일하게 */
    max-width: 550px;
  }

  @media (max-width: 480px) {
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: repeat(4, 1fr); /* 2x4 그리드로 조정 */
    gap: 16px;
    padding: 35px 15px 35px 5px; /* 상하 패딩을 35px로 동일하게 */
    max-width: 400px;
  }
`

const ClothingItemCard = styled.div`
  position: relative; /* 체크박스 위치를 위해 필요 */
  width: 100%;
  aspect-ratio: 85/125; /* 조금 더 큰 비율로 변경 */
  border-radius: 14px; /* 더 둥근 모서리 */
  overflow: visible; /* 체크박스가 잘리지 않도록 visible로 변경 */
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  background: #f8f8f8; /* 더 연한 배경색 */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06); /* 기본 그림자 추가 */

  &:hover {
    transform: scale(1.03) translateY(-2px); /* 덜 강한 호버 효과 */
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12); /* 부드러운 그림자 */
  }
`

const ClothingImage = styled.div`
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 100%);
  background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" fill="%23f0f0f0"/><path d="M20 15l5 5-5 5-5-5z" fill="%23ccc"/></svg>');
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover;
  border-radius: 13px;
  overflow: hidden; /* 이미지만 overflow hidden으로 유지 */
`

// 전체 코디용 분할 이미지 컨테이너
const SplitCoordinationImage = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  border-radius: 13px;
  overflow: hidden;
`

// 상의 이미지 (상단 절반)
const UpperHalf = styled.div`
  width: 100%;
  height: 50%;
  background: linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 100%);
  background-repeat: no-repeat;
  background-size: cover;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: rgba(255, 255, 255, 0.3);
  }
`

// 하의 이미지 (하단 절반)
const LowerHalf = styled.div`
  width: 100%;
  height: 50%;
  background: linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 100%);
  background-repeat: no-repeat;
  background-size: cover;
`

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 40px 20px;
  text-align: center;
`

const EmptyMessage = styled.div`
  font-size: 18px;
  font-weight: 600;
  color: #666;
  margin-bottom: 8px;
`

const EmptySubMessage = styled.div`
  font-size: 14px;
  color: #999;
`

const LoadingState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 40px 20px;
  text-align: center;
`

const LoadingSpinner = styled.div`
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
`

const LoadingMessage = styled.div`
  font-size: 16px;
  color: #666;
`

const ErrorState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 40px 20px;
  text-align: center;
`

const ErrorMessage = styled.div`
  font-size: 16px;
  font-weight: 500;
  color: #d32f2f;
  margin-bottom: 16px;
  line-height: 1.5;
`

const RetryButton = styled.button`
  padding: 8px 16px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: #0056b3;
  }

  &:active {
    transform: translateY(1px);
  }
`

const PageSidebar = styled.div`
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 8px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 24px;
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  z-index: 10;

  @media (max-width: 768px) {
    right: 12px;
    padding: 12px 6px;
    gap: 8px;
    border-radius: 20px;
  }

  @media (max-width: 480px) {
    right: 8px;
    padding: 10px 5px;
    gap: 6px;
    border-radius: 16px;
  }
`

const PageIndicatorBar = styled.button<{ $isActive: boolean }>`
  width: 4px;
  height: 32px;
  border: none;
  border-radius: 2px;
  background: ${(props) =>
    props.$isActive
      ? 'linear-gradient(180deg, #007bff 0%, #0056b3 100%)'
      : 'rgba(200, 200, 200, 0.6)'};
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;

  &:hover:not(:disabled) {
    background: ${(props) =>
      props.$isActive
        ? 'linear-gradient(180deg, #0056b3 0%, #004494 100%)'
        : 'rgba(150, 150, 150, 0.8)'};
    transform: scaleX(1.2);
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  @media (max-width: 768px) {
    width: 3px;
    height: 28px;
  }

  @media (max-width: 480px) {
    width: 3px;
    height: 24px;
  }
`

const PageInfo = styled.div`
  position: absolute;
  bottom: -80px; /* 컨테이너 밖 위치 */
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  z-index: 1000; /* 더 높은 z-index */

  @media (max-width: 768px) {
    bottom: -70px;
    padding: 10px 16px;
  }
`

const PageText = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: #333;

  @media (max-width: 768px) {
    font-size: 13px;
  }
`

const ItemsText = styled.div`
  font-size: 11px;
  color: #666;

  @media (max-width: 768px) {
    font-size: 10px;
  }
`

// 체크박스 관련 스타일
const CheckboxContainer = styled.div`
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 30; /* 더 높은 z-index로 확실히 위에 표시 */
  background: rgba(255, 255, 255, 0.95); /* 더 불투명한 배경 */
  border: 2px solid rgba(0, 123, 255, 0.3); /* 파란색 테두리 추가 */
  border-radius: 50%;
  width: 28px; /* 크기 증가 */
  height: 28px; /* 크기 증가 */
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.2); /* 더 뚜렷한 그림자 */
  transition: all 0.2s ease; /* 부드러운 전환 효과 */
  pointer-events: auto; /* 클릭 이벤트 확실히 받도록 */

  &:hover {
    background: rgba(255, 255, 255, 1);
    border-color: rgba(0, 123, 255, 0.6);
    transform: scale(1.1);
  }
`

const Checkbox = styled.input`
  width: 18px; /* 크기 증가 */
  height: 18px; /* 크기 증가 */
  cursor: pointer;
  accent-color: #007bff;
  border: 2px solid #007bff; /* 테두리 추가 */
  border-radius: 3px; /* 약간 둥근 모서리 */
  appearance: none; /* 기본 스타일 제거 */
  position: relative;
  background: white;
  transition: all 0.2s ease;

  /* 체크된 상태 스타일 */
  &:checked {
    background: #007bff;
    border-color: #007bff;
  }

  /* 체크 표시 추가 */
  &:checked::after {
    content: '✓';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    color: white;
    font-size: 12px;
    font-weight: bold;
  }

  &:hover {
    border-color: #0056b3;
    box-shadow: 0 0 5px rgba(0, 123, 255, 0.3);
  }
`

export default HybridScrollGrid
