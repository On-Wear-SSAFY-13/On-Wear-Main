import {
  useRef,
  useEffect,
  useState,
  useMemo,
  useCallback,
  memo,
  useId,
} from 'react'
import styled from '@emotion/styled'
import { gsap } from 'gsap'
import { Observer } from 'gsap/Observer'

gsap.registerPlugin(Observer)

// AnimatedCheckbox 컴포넌트 인터페이스
interface AnimatedCheckboxProps {
  checked: boolean
  onChange: () => void
}

// AnimatedCheckbox 컴포넌트
const AnimatedCheckbox: React.FC<AnimatedCheckboxProps> = ({
  checked,
  onChange,
}) => {
  const checkboxId = useId()

  return (
    <>
      <HiddenCheckboxInput
        type="checkbox"
        id={checkboxId}
        checked={checked}
        onChange={onChange}
      />
      <CheckboxLabel htmlFor={checkboxId} $checked={checked}>
        <CheckboxSvg width="18px" height="18px" viewBox="0 0 18 18">
          <CheckboxPath
            d="M1,9 L1,3.5 C1,2 2,1 3.5,1 L14.5,1 C16,1 17,2 17,3.5 L17,14.5 C17,16 16,17 14.5,17 L3.5,17 C2,17 1,16 1,14.5 L1,9 Z"
            $checked={checked}
          />
          <CheckboxPolyline points="1 9 7 14 15 4" $checked={checked} />
        </CheckboxSvg>
      </CheckboxLabel>
    </>
  )
}

import {
  type ClothingItem,
  type CodiClothingItem,
  type WishlistItem,
  type CoordinationItem,
} from '@/features/fittingroom/types'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'
import { getProductDetail } from '@/common/clothes_detail/apis/clothesDetailApi'

interface HybridScrollGridProps {
  items: ClothingItem[] | CodiClothingItem[]
  activeTab: 'wishlist' | 'mycodi'
  activeCategory: 'Total' | 'Upper' | 'Lower'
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
  // 코디 삭제 관련 props
  isDeleteMode?: boolean
  selectedCodiIds?: number[]
  onCodiSelect?: (coordinationId: number) => void
  // 코디 선택/삭제 버튼 관련 props
  onSelectClick?: () => void
  onSaveClick?: () => void
  onCancelClick?: () => void
  canSave?: boolean
  onDeleteClick?: () => void
  onDeleteSaveClick?: () => void
  onDeleteCancelClick?: () => void
  canDelete?: boolean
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
  isDeleteMode = false,
  selectedCodiIds = [],
  onCodiSelect,
  onSelectClick,
  onSaveClick,
  onCancelClick,
  canSave = false,
  onDeleteClick,
  onDeleteSaveClick,
  onDeleteCancelClick,
  canDelete = false,
}: HybridScrollGridProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const pageInfoRef = useRef<HTMLDivElement>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [isAnimating, setIsAnimating] = useState(false)
  const pageInfoTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // 반응형 페이지당 아이템 수 계산 (4개씩 한 줄로 유지)
  const [itemsPerPage, setItemsPerPage] = useState(8)

  // 화면 크기에 따른 페이지당 아이템 수 계산
  useEffect(() => {
    const calculateItemsPerPage = () => {
      const width = window.innerWidth
      const height = window.innerHeight

      // 실제 사용 가능한 화면 높이 계산
      // 헤더(약 60px) + 네비게이션(약 100px) + 여백(약 60px) = 220px 제외
      const reservedHeight = 220
      const availableHeight = height - reservedHeight

      // 각 상품 카드의 예상 높이 (이미지 + 패딩 + 간격)
      const cardHeight = width < 768 ? 200 : 220 // 모바일에서 더 컴팩트

      // 최적 행 수 계산 (최소 1행)
      let rowsPerPage = Math.max(1, Math.floor(availableHeight / cardHeight))

      // 화면 크기별 최소/최대 제한 설정
      if (width >= 1200) {
        // 큰 모니터: 최소 3행, 최대 8행
        rowsPerPage = Math.min(Math.max(rowsPerPage, 3), 8)
      } else if (width >= 768) {
        // 데스크톱/노트북: 최소 2행, 최대 6행
        rowsPerPage = Math.min(Math.max(rowsPerPage, 2), 6)
      } else {
        // 모바일: 최소 2행, 최대 10행 (세로 스크롤 활용)
        rowsPerPage = Math.min(Math.max(rowsPerPage, 2), 10)
      }

      // 매우 작은 화면에서는 최소 1행 보장
      if (height < 400) {
        rowsPerPage = Math.max(rowsPerPage, 1)
      }

      return rowsPerPage * 4 // 4개씩 한 줄
    }

    const updateItemsPerPage = () => {
      setItemsPerPage(calculateItemsPerPage())
    }

    // 초기 설정
    updateItemsPerPage()

    // 리사이즈 이벤트 리스너
    window.addEventListener('resize', updateItemsPerPage)

    return () => {
      window.removeEventListener('resize', updateItemsPerPage)
    }
  }, [])

  // 호버 상태 추적 (카드ID별로 어떤 영역이 호버되었는지 추적)
  const [hoveredAreaState, setHoveredAreaState] = useState<{
    [cardId: string]: 'try-on' | 'detail' | null
  }>({})

  // 호버 이벤트 핸들러 - 단순한 교차 호버 효과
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
    if (activeCategory === 'Total') {
      return items
    }

    return items.filter((item) => {
      if (activeCategory === 'Upper') {
        // 상의: 상의 단일상품만 (전체 코디 제외)
        return item.type === 'top'
      }
      if (activeCategory === 'Lower') {
        // 하의: 하의 단일상품만 (전체 코디 제외)
        return item.type === 'bottom'
      }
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

  // GSAP Observer로 스크롤 감지 (HybridScrollGrid 컨테이너 내에서만)
  useEffect(() => {
    if (totalPages <= 1 || !containerRef.current) return

    const observer = Observer.create({
      target: containerRef.current, // window 대신 컨테이너로 제한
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

              // 체크박스 표시 조건 디버깅
              const shouldShowCheckbox =
                (activeTab === 'wishlist' && isSelectionMode) ||
                (activeTab === 'mycodi' && isDeleteMode)

              // 체크박스 모드에서 카드 클릭 핸들러
              const handleCardClick = () => {
                if (shouldShowCheckbox) {
                  if (activeTab === 'wishlist') {
                    onItemSelect?.(item.id, item.type)
                  } else {
                    // 내 코디에서 삭제 모드
                    if (codiItem?.coordinationId !== undefined) {
                      onCodiSelect?.(codiItem.coordinationId)
                    }
                  }
                }
              }

              // 체크박스가 선택된 상태인지 확인
              const isSelected =
                shouldShowCheckbox &&
                (activeTab === 'wishlist'
                  ? // 찜목록: 상의/하의 선택 확인
                    (item.type === 'top' &&
                      selectedItems.upperId === item.id) ||
                    (item.type === 'bottom' &&
                      selectedItems.lowerId === item.id)
                  : // 내 코디: 코디 ID 선택 확인
                    codiItem?.coordinationId !== undefined &&
                    selectedCodiIds.includes(codiItem.coordinationId))

              return (
                <ClothingItemCard
                  key={cardId}
                  className="clothing-item-card"
                  onClick={shouldShowCheckbox ? handleCardClick : undefined}
                  $isCheckboxMode={shouldShowCheckbox}
                >
                  {/* 체크박스 (찜목록에서 선택 모드일 때 또는 내 코디에서 삭제 모드일 때 표시) */}
                  {shouldShowCheckbox && (
                    <CheckboxContainer
                      onClick={(e) => {
                        e.stopPropagation() // 이벤트 버블링 방지
                      }}
                    >
                      <AnimatedCheckbox
                        checked={
                          activeTab === 'wishlist'
                            ? // 찜목록: 상의/하의 선택 확인
                              (item.type === 'top' &&
                                selectedItems.upperId === item.id) ||
                              (item.type === 'bottom' &&
                                selectedItems.lowerId === item.id)
                            : // 내 코디: 코디 ID 선택 확인
                              codiItem?.coordinationId !== undefined &&
                              selectedCodiIds.includes(codiItem.coordinationId)
                        }
                        onChange={() => {
                          // AnimatedCheckbox의 onChange - label 클릭 시 실행되는 실제 로직
                          if (activeTab === 'wishlist') {
                            onItemSelect?.(item.id, item.type)
                          } else {
                            // 내 코디에서 삭제 모드
                            if (codiItem?.coordinationId !== undefined) {
                              onCodiSelect?.(codiItem.coordinationId)
                            }
                          }
                        }}
                      />
                    </CheckboxContainer>
                  )}

                  {/* 단일 상품과 전체 코디에 따른 이미지 구조 분기 */}
                  {codiItem?.isFullCoordination ? (
                    // 전체 코디: 분할 이미지 구조 사용
                    <SplitCoordinationImage
                      className="clothing-image"
                      data-image-container="split"
                      $isFullCoordination={true}
                    >
                      <MemoizedUpperHalf
                        $imageUrl={upperImage}
                        $isGrayscale={currentHoveredArea === 'try-on'}
                        $isSelected={isSelected}
                      />
                      <MemoizedLowerHalf
                        $imageUrl={lowerImage}
                        $isGrayscale={currentHoveredArea === 'detail'}
                        $isSelected={isSelected}
                      />
                    </SplitCoordinationImage>
                  ) : (
                    // 단일 상품: 전체 이미지 구조 사용 (호버 시 필터 오버레이 적용)
                    <SingleProductImage
                      className="clothing-image"
                      data-image-container="single"
                      $imageUrl={item.image}
                      $isSelected={isSelected}
                    >
                      <SingleProductFilterOverlay
                        $isVisible={currentHoveredArea === 'try-on'}
                        $area="upper"
                      />
                      <SingleProductFilterOverlay
                        $isVisible={currentHoveredArea === 'detail'}
                        $area="lower"
                      />
                    </SingleProductImage>
                  )}

                  {/* 호버 시 나타나는 버튼 오버레이 (체크박스 모드가 아닐 때만 표시) */}
                  {!shouldShowCheckbox && (
                    <HoverOverlay data-hover-overlay>
                      <TryOnArea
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
                                      productDetailResponse.data
                                        .productImageUrl,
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
                                      wishlistItem?.productImageUrl ||
                                      item.image,
                                    styleList: [],
                                    liked: true,
                                  }
                                }
                              } catch (error) {
                                console.error(
                                  '상품 상세 정보 조회 실패:',
                                  error,
                                )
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
                                productId:
                                  coordinationId?.toString() || item.id,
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

      {/* 코디 선택/삭제 버튼들 - 중앙 하단에 위치 */}
      <CoordinationActionsContainer>
        {activeTab === 'wishlist' ? (
          // 찜목록 탭: 코디 선택 버튼만 표시
          isSelectionMode ? (
            <ActionButtonGroup>
              <CoordinationActionButton
                onClick={onSaveClick}
                disabled={!canSave}
                colorIndex={1}
                width="100px"
              >
                코디 저장
              </CoordinationActionButton>
              <CoordinationActionButton
                onClick={onCancelClick}
                disabled={false}
                colorIndex={1}
                width="80px"
              >
                취소
              </CoordinationActionButton>
            </ActionButtonGroup>
          ) : (
            <CoordinationActionButton
              onClick={onSelectClick}
              disabled={false}
              colorIndex={1}
              width="120px"
            >
              코디 선택
            </CoordinationActionButton>
          )
        ) : // 내 코디 탭: 코디 삭제 버튼 표시
        isDeleteMode ? (
          <ActionButtonGroup>
            <CoordinationActionButton
              onClick={onDeleteSaveClick}
              disabled={!canDelete}
              colorIndex={2}
              width="100px"
            >
              삭제
            </CoordinationActionButton>
            <CoordinationActionButton
              onClick={onDeleteCancelClick}
              disabled={false}
              colorIndex={1}
              width="80px"
            >
              취소
            </CoordinationActionButton>
          </ActionButtonGroup>
        ) : (
          <CoordinationActionButton
            onClick={onDeleteClick}
            disabled={false}
            colorIndex={2}
            width="120px"
          >
            코디 삭제
          </CoordinationActionButton>
        )}
      </CoordinationActionsContainer>
    </HybridContainer>
  )
}

// Styled Components
const HybridContainer = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 300px;
  max-height: none; /* 높이 제한 제거 */
  overflow: visible; /* 스크롤 제거 */
  background: transparent;
  margin-top: 16px;

  /* 대형 디스플레이에서 적정 높이 확보 */
  @media (min-width: 1440px) {
    min-height: 400px;
  }

  @media (min-width: 1200px) and (max-width: 1439px) {
    min-height: 350px;
  }

  /* 반응형 최소 높이 조정 */
  @media (max-width: 768px) {
    min-height: 300px;
  }

  @media (max-width: 480px) {
    min-height: 250px;
  }
`

const PageSection = styled.div`
  position: relative;
  width: 100%;
  height: auto;
  min-height: 200px; /* 상품 그리드에 맞는 최소 높이 */
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  visibility: hidden;
  padding: 5px 10px 10px 10px; /* 패딩 최소화 */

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

  /* 대형 디스플레이에서 적정 높이 확보 */
  @media (min-width: 1440px) {
    min-height: 250px;
    padding: 8px 12px 12px 12px;
  }

  @media (min-width: 1200px) and (max-width: 1439px) {
    min-height: 225px;
    padding: 6px 11px 11px 11px;
  }

  /* 반응형 최소 높이 조정 */
  @media (max-width: 768px) {
    min-height: 180px;
    padding: 4px 8px 8px 8px;
  }

  @media (max-width: 480px) {
    min-height: 150px;
    padding: 3px 6px 6px 6px;
  }
`

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  padding: 0px 16px 0px 0;
  max-width: 100%;
  width: 100%;
  align-items: stretch;
  justify-items: center;
  isolation: isolate;

  /* 1300px 기준 정상 크기 유지 - 대형 화면에서도 그 이상 커지지 않도록 제한 */
  @media (min-width: 1301px) {
    grid-template-columns: repeat(
      4,
      minmax(auto, 160px)
    ); /* 1300px에서의 상품 크기 기준 고정 */
    justify-content: center;
    gap: 12px;
    padding: 0px 12px 0px 0;
    max-width: 1300px; /* 그리드 전체 최대 너비 제한 */
    margin: 0 auto; /* 중앙 정렬 */
  }

  @media (min-width: 1200px) and (max-width: 1300px) {
    gap: 12px;
    padding: 0px 12px 0px 0;
  }

  @media (max-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
    gap: 14px;
    padding: 0px 8px 0px 0;
  }

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    padding: 0px 4px 0px 0;
  }

  @media (max-width: 480px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    padding: 0px 2px 0px 0;
  }
`

const ClothingItemCard = styled.div<{ $isCheckboxMode?: boolean }>`
  position: relative;
  width: 100%;
  max-width: 160px; /* 1300px 화면에서의 정상 크기 기준 고정 */
  max-height: 213px; /* 모든 카드 통일 (160px * 4/3 = 213px) */
  aspect-ratio: 3/4; /* 모든 카드 3:4 비율 통일 (찜목록과 동일) */
  overflow: hidden; /* visible에서 hidden으로 변경하여 이미지 잘림 방지 */
  cursor: ${({ $isCheckboxMode }) => ($isCheckboxMode ? 'pointer' : 'default')};
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  background: #f8f8f8;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  margin: 0 auto; /* 중앙 정렬 */

  &:hover {
    transform: scale(1.03) translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
  }

  /* 카드 호버 시 버튼 오버레이 표시 */
  &:hover [data-hover-overlay] {
    opacity: 1;
    visibility: visible;
  }

  @media (max-width: 1200px) {
    max-width: 140px;
    max-height: 187px;
  }

  @media (max-width: 1024px) {
    max-width: 130px;
    max-height: 173px;
  }

  @media (max-width: 768px) {
    max-width: 120px;
    max-height: 160px;
  }

  @media (max-width: 480px) {
    max-width: 100px;
    max-height: 133px;
  }
`

// 전체 코디용 분할 이미지 컨테이너
const SplitCoordinationImage = styled.div<{ $isFullCoordination?: boolean }>`
  width: 100%;
  height: 100%;
  max-height: 213px; /* 모든 카드 통일 높이 (160px * 4/3 = 213px) */
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: filter 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  will-change: filter;
`

// 상의 이미지 (상단 절반) - 상의 전체 이미지 표시
const UpperHalf = styled.div<{
  $imageUrl?: string
  $isGrayscale?: boolean
  $isSelected?: boolean
}>`
  width: 100%;
  height: 50%;
  background: linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 100%);
  background-image: ${(props) =>
    props.$imageUrl ? `url(${props.$imageUrl})` : 'none'};
  background-repeat: no-repeat;
  background-size: cover; /* 카드 전체를 덮도록 cover 사용 */
  background-position: center; /* 중앙 정렬 */
  position: relative;
  filter: ${(props) =>
    props.$isGrayscale || props.$isSelected
      ? 'grayscale(100%) brightness(0.15)'
      : 'none'};
  transition: filter 0.3s cubic-bezier(0.4, 0, 0.2, 1);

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

// 하의 이미지 (하단 절반) - 하의 전체 이미지 표시
const LowerHalf = styled.div<{
  $imageUrl?: string
  $isGrayscale?: boolean
  $isSelected?: boolean
}>`
  width: 100%;
  height: 50%;
  background: linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 100%);
  background-image: ${(props) =>
    props.$imageUrl ? `url(${props.$imageUrl})` : 'none'};
  background-repeat: no-repeat;
  background-size: cover; /* 카드 전체를 덮도록 cover 사용 */
  background-position: center; /* 중앙 정렬 */
  filter: ${(props) =>
    props.$isGrayscale || props.$isSelected
      ? 'grayscale(100%) brightness(0.15)'
      : 'none'};
  transition: filter 0.3s cubic-bezier(0.4, 0, 0.2, 1);
`

// 단일 상품용 전체 이미지 컨테이너
const SingleProductImage = styled.div<{
  $imageUrl?: string
  $isSelected?: boolean
}>`
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 100%);
  background-image: ${(props) =>
    props.$imageUrl ? `url(${props.$imageUrl})` : 'none'};
  background-repeat: no-repeat;
  background-size: cover; /* 카드 전체를 덮도록 cover 사용 */
  background-position: center; /* 중앙 정렬 */
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  filter: ${(props) =>
    props.$isSelected ? 'grayscale(100%) brightness(0.15)' : 'none'};

  &:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  }
`

// 단일 상품용 필터 오버레이 (영역별 호버 시 필터만 적용)
const SingleProductFilterOverlay = styled.div<{
  $isVisible?: boolean
  $area?: 'upper' | 'lower'
}>`
  position: absolute;
  left: 0;
  right: 0;
  width: 100%;
  height: 50%;
  background: rgba(0, 0, 0, 0.7);
  opacity: ${(props) => (props.$isVisible ? 1 : 0)};
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  pointer-events: none;
  z-index: 10;

  ${(props) =>
    props.$area === 'upper' &&
    `
    top: 0;
  `}

  ${(props) =>
    props.$area === 'lower' &&
    `
    bottom: 0;
  `}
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
  bottom: 50px; /* 축소된 코디 버튼 컨테이너 위쪽에 위치 */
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
    bottom: 45px;
    padding: 6px 12px;
  }

  @media (max-width: 480px) {
    bottom: 40px;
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
  z-index: 30;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  cursor: pointer;
`

// AnimatedCheckbox styled components
const HiddenCheckboxInput = styled.input`
  display: none;
`

const CheckboxLabel = styled.label<{ $checked: boolean }>`
  cursor: pointer;
  position: relative;
  margin: auto;
  width: 18px;
  height: 18px;
  -webkit-tap-highlight-color: transparent;
  transform: translate3d(0, 0, 0);

  &:hover svg {
    stroke: #4285f4;
  }

  ${({ $checked }) =>
    $checked &&
    `
    svg {
      stroke: #4285f4;
    }
  `}
`

const CheckboxSvg = styled.svg`
  position: relative;
  z-index: 1;
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke: #c8ccd4;
  stroke-width: 1.5;
  transform: translate3d(0, 0, 0);
  transition: all 0.2s ease;
`

const CheckboxPath = styled.path<{ $checked: boolean }>`
  stroke-dasharray: 60;
  stroke-dashoffset: 0;
  transition: all 0.3s linear;

  ${({ $checked }) =>
    $checked &&
    `
    stroke: #4285f4;
    stroke-dashoffset: 60;
  `}
`

const CheckboxPolyline = styled.polyline<{ $checked: boolean }>`
  stroke-dasharray: 22;
  stroke-dashoffset: 66;
  transition: all 0.2s linear;
  transition-delay: ${({ $checked }) => ($checked ? '0.15s' : '0s')};

  ${({ $checked }) =>
    $checked &&
    `
    stroke: #4285f4;
    stroke-dashoffset: 42;
  `}
`

// 시착하기 영역 (상단 50%) - 단순화
const TryOnArea = styled.div`
  flex: 1;
  display: flex;
  width: 100%
  align-items: center;
  justify-content: center;
  position: relative;
  background: transparent;
  transition: background 0.3s ease;
`

// 상세페이지 영역 (하단 50%) - 단순화
const DetailArea = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background: transparent;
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

// React.memo로 최적화된 UpperHalf 컴포넌트
const MemoizedUpperHalf = memo<{
  $imageUrl?: string
  $isGrayscale?: boolean
  $isSelected?: boolean
}>(({ $imageUrl, $isGrayscale, $isSelected }) => {
  return (
    <UpperHalf
      $imageUrl={$imageUrl}
      $isGrayscale={$isGrayscale}
      $isSelected={$isSelected}
    />
  )
})

MemoizedUpperHalf.displayName = 'MemoizedUpperHalf'

// React.memo로 최적화된 LowerHalf 컴포넌트
const MemoizedLowerHalf = memo<{
  $imageUrl?: string
  $isGrayscale?: boolean
  $isSelected?: boolean
}>(({ $imageUrl, $isGrayscale, $isSelected }) => {
  return (
    <LowerHalf
      $imageUrl={$imageUrl}
      $isGrayscale={$isGrayscale}
      $isSelected={$isSelected}
    />
  )
})

MemoizedLowerHalf.displayName = 'MemoizedLowerHalf'

// 코디 선택/삭제 버튼 컨테이너 - 최하단에 투명한 형태로 위치
const CoordinationActionsContainer = styled.div`
  position: absolute;
  bottom: 0; /* 컨테이너 맨 아래에 완전히 붙임 */
  left: 0;
  right: 0;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 8px 20px; /* 상하 패딩 축소 */
  padding-bottom: 20px;
  background: transparent; /* 배경 투명화 */
  z-index: 1001; /* PageInfo보다 위에 */
  min-height: 40px; /* 높이 축소 */

  @media (max-width: 768px) {
    padding: 6px 18px; /* 상하 패딩 축소 */
    gap: 10px;
    min-height: 36px; /* 높이 축소 */
  }

  @media (max-width: 480px) {
    padding: 4px 16px; /* 상하 패딩 축소 */
    gap: 8px;
    min-height: 32px; /* 높이 축소 */
  }
`

// 액션 버튼 그룹
const ActionButtonGroup = styled.div`
  display: flex;
  gap: 6px; /* 간격 축소 */
  align-items: center;

  @media (max-width: 767px) {
    gap: 4px;
  }

  @media (max-width: 480px) {
    gap: 2px;
    flex-wrap: wrap;
    justify-content: center;
  }
`

// 코디 액션 버튼 인터페이스
interface CoordinationActionButtonProps {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  colorIndex?: number
  width?: string
  className?: string
  title?: string
}

// 코디 액션 버튼 컴포넌트
const CoordinationActionButton = ({
  children,
  onClick,
  disabled = false,
  colorIndex = 0,
  width = '140px',
  className,
  title,
}: CoordinationActionButtonProps) => {
  return (
    <StyledCoordinationActionButton
      onClick={onClick}
      disabled={disabled}
      colorIndex={colorIndex}
      width={width}
      className={className}
      title={title}
    >
      {children}
    </StyledCoordinationActionButton>
  )
}

interface StyledCoordinationActionButtonProps {
  colorIndex: number
  width: string
}

const StyledCoordinationActionButton = styled.button<StyledCoordinationActionButtonProps>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 20px; /* 상하 패딩 축소 */
  margin: 0;
  color: #ffffff;
  text-decoration: none;
  text-transform: uppercase;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  letter-spacing: 1.5px;
  overflow: hidden;
  background: ${(props) => getCleanButtonColor(props.colorIndex)};
  border: none;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  width: ${(props) => props.width};
  height: 36px; /* 높이 축소 */
  font-size: 11px;
  font-family: 'NanumSquare', sans-serif;
  font-weight: 700;
  opacity: ${(props) => (props.disabled ? 0.5 : 1)};
  pointer-events: ${(props) => (props.disabled ? 'none' : 'auto')};
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
  white-space: nowrap;
  min-width: 80px;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.1);

  &:hover:not(:disabled) {
    background: ${(props) => getCleanButtonHoverColor(props.colorIndex)};
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
    transform: translateY(-2px);
    border-color: rgba(255, 255, 255, 0.2);
  }

  &:active:not(:disabled) {
    transform: translateY(-1px);
    transition: all 0.1s cubic-bezier(0.4, 0, 0.2, 1);
  }

  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(108, 117, 125, 0.4);
  }

  @media (max-width: 768px) {
    padding: 8px 16px; /* 상하 패딩 축소 */
    height: 32px; /* 높이 축소 */
    font-size: 10px;
    letter-spacing: 1.2px;
    min-width: 70px;
  }

  @media (max-width: 480px) {
    padding: 6px 12px; /* 상하 패딩 축소 */
    height: 28px; /* 높이 축소 */
    font-size: 9px;
    letter-spacing: 1px;
    min-width: 60px;
    max-width: 90px;
  }
`

// 버튼 색상 함수들
const getCleanButtonColor = (index: number): string => {
  const colors = [
    '#6c757d', // 기본 회색
    '#3b82f6', // 파란색 (코디 선택용)
    '#dc3545', // 빨간색 (삭제용)
    '#28a745', // 초록색 (저장용)
    '#ffc107', // 노란색
    '#17a2b8', // 청록색
  ]
  return colors[index % colors.length]
}

const getCleanButtonHoverColor = (index: number): string => {
  const colors = [
    '#5a6268', // 기본 회색 호버
    '#2563eb', // 파란색 호버
    '#c82333', // 빨간색 호버
    '#218838', // 초록색 호버
    '#e0a800', // 노란색 호버
    '#138496', // 청록색 호버
  ]
  return colors[index % colors.length]
}

export default HybridScrollGrid
