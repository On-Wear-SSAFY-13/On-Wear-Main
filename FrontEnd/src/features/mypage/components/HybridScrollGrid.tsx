import { useRef, useEffect, useState, useMemo, useCallback, memo } from 'react'
import styled from '@emotion/styled'
import { gsap } from 'gsap'
import { Observer } from 'gsap/Observer'

gsap.registerPlugin(Observer)

import {
  type ClothingItem,
  type CodiClothingItem,
  type WishlistItem,
  type CoordinationItem,
} from '@/features/mypage/types'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'
import { getProductDetail } from '@/common/clothes_detail/apis/clothesDetailApi'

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
  onTryOn?: (itemId: string, itemType: string) => void
  isTryingOn?: boolean
  onDetailClick?: (itemData: ClothesData) => void
  rawWishlistData?: WishlistItem[]
  rawCoordinationData?: CoordinationItem[]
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
  onTryOn,
  isTryingOn = false,
  onDetailClick,
  rawWishlistData = [],
  rawCoordinationData = [],
}: HybridScrollGridProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const pageInfoRef = useRef<HTMLDivElement>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [isAnimating, setIsAnimating] = useState(false)
  const pageInfoTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const itemsPerPage = 8

  // 호버 상태 추적 (카드ID별로 어떤 영역이 호버되었는지 추적)
  const [hoveredAreaState, setHoveredAreaState] = useState<{
    [cardId: string]: 'try-on' | 'detail' | null
  }>({})

  // 호버 이벤트 핸들러
  const handleAreaHover = useCallback(
    (cardId: string, area: 'try-on' | 'detail') => {
      setHoveredAreaState((prev) => ({ ...prev, [cardId]: area }))
    },
    [],
  )

  const handleAreaLeave = useCallback((cardId: string) => {
    setHoveredAreaState((prev) => ({ ...prev, [cardId]: null }))
  }, [])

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

  // PageInfo 자동 표시/숨김 함수
  const showPageInfoTemporarily = useCallback(() => {
    const pageInfo = pageInfoRef.current
    if (!pageInfo) return

    // 이전 타이머가 있으면 클리어
    if (pageInfoTimeoutRef.current) {
      clearTimeout(pageInfoTimeoutRef.current)
    }

    // PageInfo 애니메이션으로 나타나기 (fadein + slide up)
    gsap.fromTo(
      pageInfo,
      {
        autoAlpha: 0,
        y: 20,
        scale: 0.9,
      },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 0.4,
        ease: 'back.out(1.7)',
      },
    )

    // 2초 후 fadeout 애니메이션으로 숨기기 (slide down)
    pageInfoTimeoutRef.current = setTimeout(() => {
      gsap.to(pageInfo, {
        autoAlpha: 0,
        y: 10,
        scale: 0.95,
        duration: 0.3,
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

  // 탭/카테고리 변경 시 첫 페이지로 이동 및 PageInfo 표시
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

        // 탭/카테고리 변경 후 PageInfo 표시
        setTimeout(() => {
          showPageInfoTemporarily()
        }, 300)
      }
    }
  }, [activeTab, activeCategory, totalPages, showPageInfoTemporarily])

  // PageInfo 초기 상태 설정 및 첫 표시
  useEffect(() => {
    const pageInfo = pageInfoRef.current
    if (pageInfo) {
      // 초기에는 숨김 상태로 설정
      gsap.set(pageInfo, { autoAlpha: 0, y: 20, scale: 0.9 })

      // 컴포넌트 마운트 후 잠시 후 첫 표시
      const timer = setTimeout(() => {
        showPageInfoTemporarily()
      }, 500)

      return () => clearTimeout(timer)
    }
  }, [showPageInfoTemporarily])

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
              const cardId = `${item.id}-${pageIndex}-${itemIndex}`

              // 현재 카드의 호버 상태 가져오기
              const currentHoveredArea = hoveredAreaState[cardId]

              // 이미지 URL들을 직접 계산 (최적화를 위해 상수로 추출)
              const upperImage = codiItem?.upperImage
              const lowerImage = codiItem?.lowerImage
              const singleImage = item.image

              return (
                <ClothingItemCard key={cardId} className="clothing-item-card">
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
                    <SplitCoordinationImage
                      className="clothing-image"
                      data-image-container="split"
                    >
                      <MemoizedUpperHalf $imageUrl={upperImage} />
                      <MemoizedLowerHalf $imageUrl={lowerImage} />
                    </SplitCoordinationImage>
                  ) : (
                    // 단일 상품 또는 찜목록: 기존과 동일한 방식
                    <ClothingImage
                      className="clothing-image"
                      data-image-container="single"
                      $imageUrl={item.image}
                    />
                  )}

                  {/* 호버 시 나타나는 버튼 오버레이 */}
                  <HoverOverlay data-hover-overlay>
                    <TryOnArea
                      data-try-on-area
                      className="try-on-area"
                      $isHovered={currentHoveredArea === 'try-on'}
                      $isOtherHovered={currentHoveredArea === 'detail'}
                      onMouseEnter={() => handleAreaHover(cardId, 'try-on')}
                      onMouseLeave={() => handleAreaLeave(cardId)}
                    >
                      <TryOnButton
                        data-try-on-button
                        onClick={(e) => {
                          e.stopPropagation()
                          if (onTryOn && !isTryingOn) {
                            onTryOn(item.id, item.type)
                          }
                        }}
                        disabled={isTryingOn}
                      >
                        {isTryingOn ? 'AI 처리중... (최대 1분)' : '시착하기'}
                      </TryOnButton>
                    </TryOnArea>
                    <DetailArea
                      data-detail-area
                      className="detail-area"
                      $isHovered={currentHoveredArea === 'detail'}
                      $isOtherHovered={currentHoveredArea === 'try-on'}
                      onMouseEnter={() => handleAreaHover(cardId, 'detail')}
                      onMouseLeave={() => handleAreaLeave(cardId)}
                    >
                      <DetailButton
                        data-detail-button
                        onClick={async (e) => {
                          e.stopPropagation()

                          let clothesData: ClothesData

                          if (activeTab === 'wishlist') {
                            // 찜목록: API 호출을 통해 실제 상품 정보 가져오기
                            try {
                              const productDetailResponse =
                                await getProductDetail(item.id)

                              if (
                                productDetailResponse.success &&
                                productDetailResponse.data
                              ) {
                                clothesData = {
                                  productId:
                                    productDetailResponse.data.productId,
                                  productBrand:
                                    productDetailResponse.data.productBrand,
                                  productName:
                                    productDetailResponse.data.productName,
                                  productPrice:
                                    productDetailResponse.data.productPrice,
                                  productUrl:
                                    productDetailResponse.data.productUrl,
                                  productImageUrl:
                                    productDetailResponse.data.productImageUrl,
                                  styleList:
                                    productDetailResponse.data.styleList,
                                  liked: productDetailResponse.data.isLiked,
                                }
                              } else {
                                // API 호출 실패 시 기본값 사용
                                const wishlistItem = rawWishlistData.find(
                                  (raw) => raw.productId === item.id,
                                )
                                clothesData = {
                                  productId: item.id,
                                  productBrand: 'Unknown Brand',
                                  productName: 'Unknown Item',
                                  productPrice: 0,
                                  productUrl: '',
                                  productImageUrl:
                                    wishlistItem?.productImageUrl || item.image,
                                  styleList: [],
                                  liked: true,
                                }
                              }
                            } catch (error) {
                              console.error('상품 상세 정보 조회 실패:', error)
                              // 에러 발생 시 기본값 사용
                              const wishlistItem = rawWishlistData.find(
                                (raw) => raw.productId === item.id,
                              )
                              clothesData = {
                                productId: item.id,
                                productBrand: 'Unknown Brand',
                                productName: 'Unknown Item',
                                productPrice: 0,
                                productUrl: '',
                                productImageUrl:
                                  wishlistItem?.productImageUrl || item.image,
                                styleList: [],
                                liked: true,
                              }
                            }
                          } else {
                            // 코디목록: rawCoordinationData에서 실제 데이터 찾기
                            const codiItem = item as CodiClothingItem
                            const coordinationId = codiItem.coordinationId
                            const coordinationData = rawCoordinationData.find(
                              (raw) => raw.coordinationId === coordinationId,
                            )

                            clothesData = {
                              productId: coordinationId?.toString() || item.id,
                              productBrand: 'Unknown Brand', // 코디 데이터에는 브랜드 정보 없음
                              productName: codiItem.isFullCoordination
                                ? 'Full Coordination'
                                : 'Single Item',
                              productPrice: 0, // 코디 데이터에는 가격 정보 없음
                              productUrl: '',
                              productImageUrl:
                                coordinationData?.upperImageUrl ||
                                coordinationData?.lowerImageUrl ||
                                item.image,
                              styleList: [],
                              liked: false,
                            }
                          }

                          onDetailClick?.(clothesData)
                        }}
                      >
                        상세 페이지
                      </DetailButton>
                    </DetailArea>
                  </HoverOverlay>

                  {/* 흑백 필터 오버레이 레이어들 */}
                  {codiItem?.isFullCoordination ? (
                    // 전체 코디의 경우: 상/하의 분리된 흑백 오버레이
                    <>
                      {/* 상의 부분 흑백 오버레이 (시착하기 버튼에 대응) */}
                      <MemoizedGrayscaleOverlay
                        className="grayscale-overlay try-on-overlay"
                        $imageUrl={upperImage}
                        $clipPath="inset(0 0 50% 0)"
                      />
                      {/* 하의 부분 흑백 오버레이 (상세페이지 버튼에 대응) */}
                      <MemoizedGrayscaleOverlay
                        className="grayscale-overlay detail-overlay"
                        $imageUrl={lowerImage}
                        $clipPath="inset(50% 0 0 0)"
                      />
                    </>
                  ) : (
                    // 단일 상품의 경우: 전체 이미지를 반으로 나눈 흑백 오버레이
                    <>
                      {/* 상단 50% 흑백 오버레이 (시착하기 버튼에 대응) */}
                      <MemoizedGrayscaleOverlay
                        className="grayscale-overlay try-on-overlay"
                        $imageUrl={singleImage}
                        $clipPath="inset(0 0 50% 0)"
                      />
                      {/* 하단 50% 흑백 오버레이 (상세페이지 버튼에 대응) */}
                      <MemoizedGrayscaleOverlay
                        className="grayscale-overlay detail-overlay"
                        $imageUrl={singleImage}
                        $clipPath="inset(50% 0 0 0)"
                      />
                    </>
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

      {/* PageInfo - 항상 렌더링되지만 애니메이션으로 표시/숨김 */}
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
  height: 100%;
  max-height: calc(100vh - 160px);
  overflow-y: auto;
  background: transparent;
  margin-top: 16px;

  /* 반응형 높이 조정 */
  @media (max-width: 768px) {
    max-height: calc(100vh - 140px);
  }

  @media (max-width: 480px) {
    max-height: calc(100vh - 120px);
  }
`

const PageSection = styled.div`
  position: relative; /* absolute → relative로 변경하여 컨테이너 내에 제대로 배치 */
  width: 100%;
  height: fit-content;
  max-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
  padding: 20px;

  /* 페이지 간 전환 시 겹침 방지 */
  &:first-of-type {
    position: relative;
  }

  &:not(:first-of-type) {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
  }
`

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 16px;
  padding: 12px 16px 0px 0;
  max-width: 100%;
  width: 100%;
  height: fit-content;
  align-items: center;
  justify-items: center;
  isolation: isolate;

  /* 큰 화면에서 간격 조정 - 4열 레이아웃 최적화 */
  @media (min-width: 1200px) {
    gap: 14px;
    padding: 10px 14px 0px 0;
  }

  @media (min-width: 1440px) {
    gap: 12px;
    padding: 8px 12px 0px 0;
  }
`

const ClothingItemCard = styled.div`
  position: relative; /* 체크박스 위치를 위해 필요 */
  width: 100%;
  aspect-ratio: 90/110; /* 4열 레이아웃에서 세로가 긴 비율 */
  overflow: visible; /* 체크박스가 잘리지 않도록 visible로 변경 */
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  background: #f8f8f8; /* 더 연한 배경색 */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06); /* 기본 그림자 추가 */

  /* 큰 화면에서 카드 비율 조정 - 4열 레이아웃에서 세로가 긴 비율 유지 */
  @media (min-width: 1200px) {
    aspect-ratio: 85/115; /* 세로가 긴 비율 */
  }

  @media (min-width: 1440px) {
    aspect-ratio: 80/120; /* 큰 화면에서 세로가 더 긴 비율 */
  }

  @media (min-width: 1600px) {
    aspect-ratio: 75/125; /* 초대형 화면에서 세로가 매우 긴 비율 */
  }

  &:hover {
    transform: scale(1.03) translateY(-2px); /* 덜 강한 호버 효과 */
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12); /* 부드러운 그림자 */
  }

  /* 카드 호버 시 버튼 오버레이 표시 */
  &:hover [data-hover-overlay] {
    opacity: 1;
    visibility: visible;
  }

  /* 카드 호버 시에만 버튼 영역에 흑백 필터 표시 */
  &:hover .grayscale-overlay {
    opacity: 1;
  }

  /* 시착하기 영역 호버 시 시착하기 오버레이 숨기기 - 복합 선택자 */
  &:hover:has(.try-on-area:hover) .try-on-overlay {
    opacity: 0 !important;
    transition: opacity 0.1s ease !important;
  }

  /* 상세페이지 영역 호버 시 상세페이지 오버레이 숨기기 - 복합 선택자 */
  &:hover:has(.detail-area:hover) .detail-overlay {
    opacity: 0 !important;
    transition: opacity 0.1s ease !important;
  }

  /* 기존 방식 fallback - 브라우저 호환성 고려 */
  &:hover .try-on-area:hover {
    z-index: 30;
  }

  &:hover .try-on-area:hover ~ .try-on-overlay {
    opacity: 0 !important;
    transition: opacity 0.1s ease !important;
  }

  &:hover .detail-area:hover {
    z-index: 30;
  }

  &:hover .detail-area:hover ~ .detail-overlay {
    opacity: 0 !important;
    transition: opacity 0.1s ease !important;
  }
`

const ClothingImage = styled.div<{ $imageUrl?: string }>`
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 100%);
  background-image: ${(props) =>
    props.$imageUrl
      ? `url(${props.$imageUrl})`
      : `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" fill="%23f0f0f0"/><path d="M20 15l5 5-5 5-5-5z" fill="%23ccc"/></svg>')`};
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover;
  overflow: hidden;
  transition: filter 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  will-change: filter;
  /* filter 속성 완전 제거 - 부모에서만 제어 */
`

// 전체 코디용 분할 이미지 컨테이너
const SplitCoordinationImage = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: filter 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  will-change: filter;
  /* filter 속성 완전 제거 - 부모에서만 제어 */
`

// 상의 이미지 (상단 절반)
const UpperHalf = styled.div<{ $imageUrl?: string }>`
  width: 100%;
  height: 50%;
  background: linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 100%);
  background-image: ${(props) =>
    props.$imageUrl ? `url(${props.$imageUrl})` : 'none'};
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center bottom; // 상의 이미지의 하단 부분 표시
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
const LowerHalf = styled.div<{ $imageUrl?: string }>`
  width: 100%;
  height: 50%;
  background: linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 100%);
  background-image: ${(props) =>
    props.$imageUrl ? `url(${props.$imageUrl})` : 'none'};
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center top; // 하의 이미지의 상단 부분 표시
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
  font-family: 'NanumSquare', sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #666;
  margin-bottom: 8px;
`

const EmptySubMessage = styled.div`
  font-family: 'NanumSquare', sans-serif;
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
  font-family: 'NanumSquare', sans-serif;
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
  font-family: 'NanumSquare', sans-serif;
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
  font-family: 'NanumSquare', sans-serif;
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
  right: 0px;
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
    right: 0px;
    padding: 12px 6px;
    gap: 8px;
    border-radius: 20px;
  }

  @media (max-width: 480px) {
    right: 0px;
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
  bottom: 20px; /* 컨테이너 하단에서 20px 위 */
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  backdrop-filter: blur(10px);
  z-index: 1000;
  opacity: 0; /* 기본적으로 숨김 */
  visibility: hidden;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  pointer-events: none; /* 클릭 이벤트 차단 */

  @media (max-width: 768px) {
    bottom: 15px;
    padding: 6px 12px;
    /* border-radius: 14px; */
  }

  @media (max-width: 480px) {
    bottom: 10px;
    padding: 5px 10px;
    border-radius: 12px;
  }
`

const PageText = styled.div`
  font-family: 'NanumSquare', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #333;

  @media (max-width: 768px) {
    font-size: 13px;
  }
`

const ItemsText = styled.div`
  font-family: 'NanumSquare', sans-serif;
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

// 시착하기 영역 (상단 50%)
const TryOnArea = styled.div<{
  $isHovered?: boolean
  $isOtherHovered?: boolean
}>`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  /* border-radius: 14px 14px 0 0; */
  position: relative;
  background: ${(props: {
    $isOtherHovered?: boolean
    $isHovered?: boolean
  }) => {
    if (props.$isOtherHovered) return 'rgba(40, 40, 40, 0.9)' // 다른 영역 호버 시 어둡게
    if (props.$isHovered) return 'rgba(187, 191, 202, 0.3)' // 자신 호버 시
    return 'rgba(187, 191, 202, 0.5)' // 기본 상태
  }};
  transition: background 0.3s ease;
`

// 상세페이지 영역 (하단 50%)
const DetailArea = styled.div<{
  $isHovered?: boolean
  $isOtherHovered?: boolean
}>`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  /* border-radius: 0 0 14px 14px; */
  position: relative;
  background: ${(props: {
    $isOtherHovered?: boolean
    $isHovered?: boolean
  }) => {
    if (props.$isOtherHovered) return 'rgba(40, 40, 40, 0.9)' // 다른 영역 호버 시 어둡게
    if (props.$isHovered) return 'rgba(187, 191, 202, 0.3)' // 자신 호버 시
    return 'rgba(187, 191, 202, 0.5)' // 기본 상태
  }};
  transition: background 0.3s ease;
`

// 호버 오버레이 - 버튼들을 포함하는 컨테이너
const HoverOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
  /* border-radius: 14px; */
  overflow: hidden;
  z-index: 20; /* 흑백 오버레이보다 위에 */
`

const TryOnButton = styled.button<{ disabled?: boolean }>`
  width: 100%;
  height: 100%;
  background: transparent; /* 배경색 제거 */
  color: ${(props) => (props.disabled ? '#ccc' : 'white')};
  border: none;
  font-family: 'NanumSquare', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 25; /* 흑백 오버레이보다 위에 */
  /* border-radius: 14px 14px 0 0; */
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.7); /* 텍스트 가독성 향상 */

  &:hover {
    transform: ${(props) => (props.disabled ? 'none' : 'translateY(-1px)')};
  }

  &:active {
    transform: ${(props) => (props.disabled ? 'none' : 'translateY(0)')};
  }

  @media (max-width: 768px) {
    font-size: 13px;
  }

  @media (max-width: 480px) {
    font-size: 12px;
  }
`

const DetailButton = styled.button`
  width: 100%;
  height: 100%;
  background: transparent; /* 배경색 제거 */
  color: white;
  border: none;
  font-family: 'NanumSquare', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 25; /* 흑백 오버레이보다 위에 */
  /* border-radius: 0 0 14px 14px; */
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.7); /* 텍스트 가독성 향상 */

  &:hover {
    transform: translateY(1px);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 768px) {
    font-size: 13px;
  }

  @media (max-width: 480px) {
    font-size: 12px;
  }
`

// 흑백 필터 오버레이 레이어
const GrayscaleOverlay = styled.div<{ $imageUrl?: string; $clipPath?: string }>`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: ${(props) =>
    props.$imageUrl ? `url(${props.$imageUrl})` : 'none'};
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  /* border-radius: 14px; */
  opacity: 0; /* 기본적으로 숨김 - 카드 호버 시에만 표시 */
  filter: grayscale(100%);
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 15; /* 이미지 위에, 버튼 아래 */
  pointer-events: none;
  will-change: opacity, filter; /* GPU 가속을 위한 최적화 */
  clip-path: ${(props) => props.$clipPath || 'none'};
  backface-visibility: hidden; /* 브라우저 최적화 */
  transform: translateZ(0); /* 하드웨어 가속 강제 */
`

// React.memo로 최적화된 GrayscaleOverlay 컴포넌트
const MemoizedGrayscaleOverlay = memo<{
  className?: string
  $imageUrl?: string
  $clipPath?: string
}>(({ className, $imageUrl, $clipPath }) => {
  return (
    <GrayscaleOverlay
      className={className}
      $imageUrl={$imageUrl}
      $clipPath={$clipPath}
    />
  )
})

MemoizedGrayscaleOverlay.displayName = 'MemoizedGrayscaleOverlay'

// React.memo로 최적화된 UpperHalf 컴포넌트
const MemoizedUpperHalf = memo<{
  $imageUrl?: string
}>(({ $imageUrl }) => {
  return <UpperHalf $imageUrl={$imageUrl} />
})

MemoizedUpperHalf.displayName = 'MemoizedUpperHalf'

// React.memo로 최적화된 LowerHalf 컴포넌트
const MemoizedLowerHalf = memo<{
  $imageUrl?: string
}>(({ $imageUrl }) => {
  return <LowerHalf $imageUrl={$imageUrl} />
})

MemoizedLowerHalf.displayName = 'MemoizedLowerHalf'

export default HybridScrollGrid
