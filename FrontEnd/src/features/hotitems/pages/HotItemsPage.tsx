/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState, useEffect, useRef, useCallback } from 'react'
import CategoryTabs from '@/features/hotitems/components/CategoryTabs'
import CategorySection from '@/features/hotitems/components/CategorySection'
import ClothesDetailModal from '@/common/clothes_detail/pages/ClothesDetailModal'
import {
  getPopularProducts,
  addToWishlist,
  getLikedProducts,
  sendUserMetrics,
  type PopularProduct,
} from '@/features/hotitems/apis/hotItemsApi'
import { getProductDetail } from '@/common/clothes_detail/apis/clothesDetailApi'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'
import { useAuthStore } from '@/common/auth'
import NeedLoginToast from '@/common/components/NeedLoginToast'

type CategoryType = 'upper' | 'lower'

type LikeActionLog = {
  userId: number
  timestamp: string
  actionType: 'like' | 'unlike'
  productId: string | null
  searchTerm: string | null
}

const UPPER_CATEGORIES = [
  { key: 'hoodie', label: 'Hoodie' },
  { key: 'knitSweater', label: 'Knit' },
  { key: 'longSleeve', label: 'Long Sleeve' },
  { key: 'manToManSweat', label: 'Sweatshirt' },
  { key: 'piqueCollarTee', label: 'Polo' },
  { key: 'shirtBlouse', label: 'Shirt' },
  { key: 'shortSleeve', label: 'Short Sleeve' },
  { key: 'sleevelessTee', label: 'Sleeveless' },
]

const LOWER_CATEGORIES = [
  { key: 'cotton', label: 'Cotton' },
  { key: 'denim', label: 'Denim' },
  { key: 'leggings', label: 'Leggings' },
  { key: 'short', label: 'Shorts' },
  { key: 'suit', label: 'Suit' },
  { key: 'training', label: 'Training' },
]

interface CategoryProducts {
  [key: string]: {
    products: PopularProduct[]
    page: number
    totalPages: number
    loading: boolean
    error: string | null
  }
}

export default function HotItemsPage() {
  const { member, isLoggedIn } = useAuthStore()
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryType>('upper')
  const [categoryProducts, setCategoryProducts] = useState<CategoryProducts>({})
  const [selectedProduct, setSelectedProduct] = useState<ClothesData | null>(
    null,
  )
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [likedProductIds, setLikedProductIds] = useState<Set<string>>(new Set())
  const [activeSection, setActiveSection] = useState<string>('upper/hoodie')
  const [showLoginToast, setShowLoginToast] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const sectionRefs = useRef<{ [key: string]: HTMLDivElement | null }>({})
  const observerRef = useRef<IntersectionObserver | null>(null)
  const isManualScrollRef = useRef<boolean>(false)

  // 컴포넌트 마운트 시 찜한 상품 목록 가져오기 (로그인 상태일 때만)
  useEffect(() => {
    const fetchLikedProducts = async () => {
      // 로그인 상태가 아닐 때는 찜 목록을 빈 상태로 초기화
      if (!isLoggedIn) {
        setLikedProductIds(new Set())
        return
      }

      try {
        const likedProducts = await getLikedProducts()
        const likedIds = new Set(likedProducts.map((item) => item.productId))
        setLikedProductIds(likedIds)

        // 기존 찜한 상품들도 세션 스토리지에 로그로 저장
        const existingLogs: LikeActionLog[] = JSON.parse(
          sessionStorage.getItem('liked_products') || '[]',
        )

        const existingProductIds = new Set(
          existingLogs.map((log) => log.productId),
        )

        // 기존 찜한 상품 중 세션에 없는 것들만 추가
        const newLogs: LikeActionLog[] = likedProducts
          .filter((item) => !existingProductIds.has(item.productId))
          .map((item) => ({
            userId: member?.memberId || 0,
            timestamp: new Date().toISOString(),
            actionType: 'like' as const,
            productId: item.productId,
            searchTerm: null,
          }))

        if (newLogs.length > 0) {
          const updatedLogs = [...existingLogs, ...newLogs]
          sessionStorage.setItem('liked_products', JSON.stringify(updatedLogs))
        }
      } catch (err) {
        console.error('Error fetching liked products:', err)
      }
    }

    fetchLikedProducts()
  }, [isLoggedIn, member?.memberId])

  // 특정 카테고리의 상품 가져오기
  const fetchCategoryProducts = useCallback(
    async (
      category: CategoryType,
      subCategory: string,
      page: number = 0,
      append: boolean = false,
    ) => {
      const categoryKey = `${category}/${subCategory}`

      // 무한 스크롤을 위한 페이지 정규화 (0-9 범위)
      const normalizedPage = ((page % 10) + 10) % 10

      // 로딩 상태 설정
      setCategoryProducts((prev) => ({
        ...prev,
        [categoryKey]: {
          ...prev[categoryKey],
          loading: true,
          error: null,
        },
      }))

      try {
        const response = await getPopularProducts(
          categoryKey,
          normalizedPage,
          10,
        )
        if (response.success && response.data) {
          const productsWithLikedStatus =
            response.data.popularClothes.content.map((product) => ({
              ...product,
              liked: likedProductIds.has(product.productId),
            }))

          setCategoryProducts((prev) => ({
            ...prev,
            [categoryKey]: {
              products: append
                ? [
                    ...(prev[categoryKey]?.products || []),
                    ...productsWithLikedStatus,
                  ]
                : productsWithLikedStatus,
              page: normalizedPage,
              totalPages: Math.min(response.data.popularClothes.totalPages, 10), // 최대 10페이지로 제한
              loading: false,
              error: null,
            },
          }))
        } else {
          setCategoryProducts((prev) => ({
            ...prev,
            [categoryKey]: {
              ...prev[categoryKey],
              loading: false,
              error: response.message || '상품을 불러오는데 실패했습니다.',
            },
          }))
        }
      } catch (err) {
        console.error('Error fetching popular products:', err)
        setCategoryProducts((prev) => ({
          ...prev,
          [categoryKey]: {
            ...prev[categoryKey],
            loading: false,
            error: '상품을 불러오는데 실패했습니다.',
          },
        }))
      }
    },
    [likedProductIds],
  )

  // 선택된 카테고리의 상품 초기 로드 - 모든 하위 카테고리를 병렬로 로드
  useEffect(() => {
    const loadSelectedCategory = async () => {
      // 첫 로드 시에만 로딩 화면 표시
      if (Object.keys(categoryProducts).length === 0) {
        setIsLoading(true)
        setLoadingProgress(0)

        // 프로그레스 바 시뮬레이션
        const progressInterval = setInterval(() => {
          setLoadingProgress((prev) => {
            if (prev >= 90) {
              clearInterval(progressInterval)
              return 90
            }
            return prev + Math.random() * 15
          })
        }, 100)
      }

      const categories =
        selectedCategory === 'upper' ? UPPER_CATEGORIES : LOWER_CATEGORIES

      // 이미 로드된 카테고리는 건너뛰고, 로드되지 않은 카테고리만 로드
      const loadPromises = categories
        .filter((category) => {
          const categoryKey = `${selectedCategory}/${category.key}`
          return (
            !categoryProducts[categoryKey]?.products ||
            categoryProducts[categoryKey].products.length === 0
          )
        })
        .map((category) =>
          fetchCategoryProducts(selectedCategory, category.key, 0, false),
        )

      if (loadPromises.length > 0) {
        await Promise.all(loadPromises)
      }

      // 첫 로드 완료 시 로딩 화면 숨김
      if (Object.keys(categoryProducts).length === 0) {
        setLoadingProgress(100)
        setTimeout(() => {
          setIsLoading(false)
        }, 300)
      }
    }

    // likedProductIds가 비어있어도 로드하도록 수정
    loadSelectedCategory()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, fetchCategoryProducts])

  // Intersection Observer 설정
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        // 수동 스크롤 중이 아닐 때만 activeSection 업데이트
        if (!isManualScrollRef.current) {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const sectionId = entry.target.getAttribute('data-section')
              if (sectionId) {
                setActiveSection(sectionId)
              }
            }
          })
        }
      },
      { threshold: 0.3 },
    )

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect()
      }
    }
  }, [])

  // 섹션 ref 설정
  const setSectionRef = useCallback(
    (sectionId: string) => (el: HTMLDivElement | null) => {
      sectionRefs.current[sectionId] = el
      if (el && observerRef.current) {
        observerRef.current.observe(el)
      }
    },
    [],
  )

  const handleCategoryChange = (category: CategoryType) => {
    setSelectedCategory(category)

    // 첫 번째 하위 카테고리로 설정
    const categories =
      category === 'upper' ? UPPER_CATEGORIES : LOWER_CATEGORIES
    const firstCategory = categories[0]
    const sectionId = `${category}/${firstCategory.key}`

    // activeSection을 즉시 설정
    setActiveSection(sectionId)

    // 수동 스크롤 시작 표시
    isManualScrollRef.current = true

    // 첫 번째 하위 카테고리로 스크롤 (오프셋 적용)
    setTimeout(() => {
      const element = sectionRefs.current[sectionId]
      if (element) {
        const stickyTabsHeight = 76 + 80 // 네비게이션 바(76px) + 스티키 탭 영역(80px)
        const elementPosition = element.offsetTop - stickyTabsHeight

        window.scrollTo({
          top: elementPosition,
          behavior: 'smooth',
        })

        // 스크롤 완료 후 Observer 다시 활성화
        setTimeout(() => {
          isManualScrollRef.current = false
        }, 1000) // 스크롤 애니메이션 완료 후
      }
    }, 100) // DOM 업데이트 후 스크롤 실행
  }

  const handleSubCategoryClick = (subCategory: string) => {
    const sectionId = `${selectedCategory}/${subCategory}`

    // activeSection을 즉시 설정
    setActiveSection(sectionId)

    // 수동 스크롤 시작 표시
    isManualScrollRef.current = true

    const element = sectionRefs.current[sectionId]
    if (element) {
      const stickyTabsHeight = 76 + 80 // 네비게이션 바(76px) + 스티키 탭 영역(80px)
      const elementPosition = element.offsetTop - stickyTabsHeight

      window.scrollTo({
        top: elementPosition,
        behavior: 'smooth',
      })

      // 스크롤 완료 후 Observer 다시 활성화
      setTimeout(() => {
        isManualScrollRef.current = false
      }, 1000) // 스크롤 애니메이션 완료 후
    }
  }

  const loadMoreProducts = (
    category: CategoryType,
    subCategory: string,
    page: number,
  ) => {
    const categoryKey = `${category}/${subCategory}`
    const currentData = categoryProducts[categoryKey]
    // 무한 스크롤: 0-9 페이지 범위에서 순환
    if (currentData && !currentData.loading) {
      // 페이지를 0-9 범위로 정규화 (무한 스크롤)
      const normalizedPage = ((page % 10) + 10) % 10
      fetchCategoryProducts(category, subCategory, normalizedPage, false)
    }
  }

  const handleProductClick = async (productId: string) => {
    try {
      const response = await getProductDetail(productId)
      if (response.success && response.data) {
        const clothesData: ClothesData = {
          productId: response.data.productId,
          productBrand: response.data.productBrand,
          productName: response.data.productName,
          productPrice: response.data.productPrice,
          productUrl: response.data.productUrl,
          styleList: response.data.styleList,
          productImageUrl: response.data.productImageUrl,
          liked: response.data.isLiked,
        }
        setSelectedProduct(clothesData)
        setIsModalOpen(true)
      }
    } catch (err) {
      console.error('Error fetching product detail:', err)
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedProduct(null)
  }

  // 모달에서 찜 상태 변경 시 핫아이템 페이지 상태 업데이트
  const handleModalLikeChange = (productId: string, isLiked: boolean) => {
    // 찜한 상품 목록 업데이트
    setLikedProductIds((prev) => {
      const newSet = new Set(prev)
      if (isLiked) {
        newSet.add(productId)
      } else {
        newSet.delete(productId)
      }
      return newSet
    })

    // 모든 카테고리의 상품 목록에서 하트 상태 업데이트
    setCategoryProducts((prev) => {
      const updated = { ...prev }
      Object.keys(updated).forEach((key) => {
        updated[key] = {
          ...updated[key],
          products: updated[key].products.map((p) =>
            p.productId === productId ? { ...p, liked: isLiked } : p,
          ),
        }
      })
      return updated
    })
  }

  const handleToggleLike = async (productId: string) => {
    // 로그인 상태가 아닐 때는 찜하기 기능 비활성화
    if (!isLoggedIn) {
      setShowLoginToast(true)
      return
    }

    try {
      const response = await addToWishlist(productId)
      if (response.status === 200) {
        // 찜한 상품 목록 업데이트
        setLikedProductIds((prev) => {
          const newSet = new Set(prev)
          if (newSet.has(productId)) {
            newSet.delete(productId)
          } else {
            newSet.add(productId)
          }
          return newSet
        })

        // 모든 카테고리의 상품 목록에서 하트 상태 업데이트
        setCategoryProducts((prev) => {
          const updated = { ...prev }
          Object.keys(updated).forEach((key) => {
            updated[key] = {
              ...updated[key],
              products: updated[key].products.map((p) =>
                p.productId === productId ? { ...p, liked: !p.liked } : p,
              ),
            }
          })
          return updated
        })
      }

      // 세션 스토리지에 찜하기 로그 저장 (recommend 폴더와 동일한 패턴)
      const existingLogs: LikeActionLog[] = JSON.parse(
        sessionStorage.getItem('liked_products') || '[]',
      )

      // 해당 상품이 이미 찜 목록에 있는지 확인
      const isAlreadyLiked = existingLogs.some(
        (log) => log.productId === productId,
      )

      const newLog: LikeActionLog = {
        userId: member?.memberId || 0,
        timestamp: new Date().toISOString(),
        actionType: isAlreadyLiked ? 'unlike' : 'like',
        productId: productId,
        searchTerm: null,
      }

      // filter로 새로운 배열 반환하기 때문에 사용
      let updatedLogs: LikeActionLog[]

      if (!isAlreadyLiked) {
        // 찜하기: 로그 추가
        updatedLogs = [...existingLogs, newLog]
      } else {
        // 찜 취소: 해당 상품 로그 제거
        updatedLogs = existingLogs.filter((log) => log.productId !== productId)
      }

      // 로그를 세션 스토리지에 저장
      sessionStorage.setItem('liked_products', JSON.stringify(updatedLogs))

      // 찜한 상품이 5개 이상이면 서버에 저장
      if (updatedLogs.length >= 5) {
        try {
          await sendUserMetrics(updatedLogs)
          // 저장 후 세션 스토리지 비우기 등 추가 로직
          sessionStorage.removeItem('liked_products')
        } catch (error) {
          console.error('서버 저장 중 오류 발생:', error)
        }
      }
    } catch (error) {
      console.error('찜하기/찜 취소 처리 중 오류 발생:', error)
    }
  }

  return (
    <div css={containerStyle}>
      {isLoading ? (
        <div css={loadingContainerStyle}>
          <div css={loadingTextStyle}>인기 상품을 찾고 있어요...</div>
          <div css={progressBarContainerStyle}>
            <div css={progressBarStyle}>
              <div
                css={progressFillStyle}
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
            <div css={progressTextStyle}>{Math.round(loadingProgress)}%</div>
          </div>
        </div>
      ) : (
        <>
          {/* 카테고리 탭 */}
          <CategoryTabs
            selectedCategory={selectedCategory}
            activeSection={activeSection}
            categories={
              selectedCategory === 'upper' ? UPPER_CATEGORIES : LOWER_CATEGORIES
            }
            onCategoryChange={handleCategoryChange}
            onSubCategoryClick={handleSubCategoryClick}
          />

          {/* 선택된 카테고리의 하위 카테고리 섹션들 */}
          <div css={categorySectionStyle}>
            {(selectedCategory === 'upper'
              ? UPPER_CATEGORIES
              : LOWER_CATEGORIES
            ).map((category) => {
              const sectionId = `${selectedCategory}/${category.key}`
              const categoryData = categoryProducts[sectionId]

              return (
                <div
                  key={sectionId}
                  ref={setSectionRef(sectionId)}
                  data-section={sectionId}
                >
                  <CategorySection
                    categoryLabel={category.label}
                    categoryData={categoryData}
                    onProductClick={handleProductClick}
                    onToggleLike={handleToggleLike}
                    onPageChange={(page) =>
                      loadMoreProducts(selectedCategory, category.key, page)
                    }
                    isLoggedIn={isLoggedIn}
                  />
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* 상품 상세 모달 */}
      {selectedProduct && (
        <ClothesDetailModal
          open={isModalOpen}
          onClose={handleCloseModal}
          data={selectedProduct}
          onLikeChange={handleModalLikeChange}
        />
      )}

      {/* 로그인 필요 토스트 */}
      <NeedLoginToast
        show={showLoginToast}
        onClose={() => setShowLoginToast(false)}
        message="로그인이 필요합니다."
      />
    </div>
  )
}

const containerStyle = css`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0;
`

const categorySectionStyle = css`
  margin-bottom: 60px;
`

const loadingContainerStyle = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  min-height: 300px;
`

const loadingTextStyle = css`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 30px;
  text-align: center;
`

const progressBarContainerStyle = css`
  width: 100%;
  max-width: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
`

const progressBarStyle = css`
  width: 100%;
  height: 8px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
`

const progressFillStyle = css`
  height: 100%;
  background: linear-gradient(135deg, #274bc9 0%, #3b82f6 50%, #93c5fd 100%);
  border-radius: 4px;
  transition: width 0.3s ease-in-out;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.4),
      transparent
    );
    animation: shimmer 1.5s infinite;
  }

  @keyframes shimmer {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
`

const progressTextStyle = css`
  font-size: 14px;
  font-weight: 500;
  color: #666;
  text-align: center;
`
