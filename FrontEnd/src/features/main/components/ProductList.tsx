/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import ProductCard from '@/common/components/ProductCard'
import ClothesDetailModal from '@/common/clothes_detail/pages/ClothesDetailModal'
import { useState, useEffect } from 'react'
import { getPopularProducts } from '@/features/main/apis/mainApi'
import {
  addToWishlist,
  sendUserMetrics,
  getWishlist,
} from '@/features/main/apis/mainApi'
import { getProductDetail } from '@/common/clothes_detail/apis/clothesDetailApi'
import NeedLoginToast from '@/common/components/NeedLoginToast'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'
import { useAuthStore } from '@/common/auth'

type PopularProduct = {
  productId: string
  productName: string
  productBrand: string
  productPrice: number
  productImageUrl: string
  productUrl: string
  styleList: Array<string> | null
  liked: boolean
}

type LikeActionLog = {
  userId: number
  timestamp: string
  actionType: 'like' | 'unlike'
  productId: string | null
  searchTerm: string | null
}

type LikedProduct = {
  productId: string
  productUrl: string
  productCategory: string
}

// 하위 카테고리 전체 (upper/..., lower/...)
const ALL_SUBCATEGORIES = [
  // upper
  { key: 'upper/hoodie', label: 'Hoodie' },
  { key: 'upper/knitSweater', label: 'Knit' },
  { key: 'upper/longSleeve', label: 'Long Sleeve' },
  { key: 'upper/manToManSweat', label: 'Sweatshirt' },
  { key: 'upper/piqueCollarTee', label: 'Polo' },
  { key: 'upper/shirtBlouse', label: 'Shirt' },
  { key: 'upper/shortSleeve', label: 'Short Sleeve' },
  { key: 'upper/sleevelessTee', label: 'Sleeveless' },
  // lower
  { key: 'lower/cotton', label: 'Cotton' },
  { key: 'lower/denim', label: 'Denim' },
  { key: 'lower/leggings', label: 'Leggings' },
  { key: 'lower/short', label: 'Shorts' },
  { key: 'lower/suit', label: 'Suit' },
  { key: 'lower/training', label: 'Training' },
]

export default function ProductList({ category }: { category: string }) {
  const [products, setProducts] = useState<PopularProduct[]>([])
  const [selectedProduct, setSelectedProduct] = useState<ClothesData | null>(
    null,
  )
  const [showLoginToast, setShowLoginToast] = useState(false)
  const [, setWishlist] = useState<LikedProduct[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { member } = useAuthStore()
  const [activeSubKey, setActiveSubKey] = useState<string>(() => {
    const initial =
      category === 'lower'
        ? ALL_SUBCATEGORIES.find((c) => c.key.startsWith('lower/'))
        : ALL_SUBCATEGORIES.find((c) => c.key.startsWith('upper/'))
    return initial ? initial.key : ALL_SUBCATEGORIES[0].key
  })
  // 부모 category 변경 시 초기 하위 카테고리 재설정
  useEffect(() => {
    const initial =
      category === 'lower'
        ? ALL_SUBCATEGORIES.find((c) => c.key.startsWith('lower/'))
        : ALL_SUBCATEGORIES.find((c) => c.key.startsWith('upper/'))
    setActiveSubKey(initial ? initial.key : ALL_SUBCATEGORIES[0].key)
  }, [category])

  // 활성 하위 카테고리로 10개 로드
  useEffect(() => {
    const loadData = async () => {
      try {
        let wishlistProducts: LikedProduct[] = []

        // 로그인된 경우에만 찜 목록 불러오기
        if (member) {
          const wishlistResponse = await getWishlist()
          wishlistProducts = wishlistResponse.data.data as LikedProduct[]
          setWishlist(wishlistProducts)
        }

        // 활성 하위 카테고리로 인기 상품 10개 불러오기
        const popularProductsResponse = await getPopularProducts(
          activeSubKey,
          0,
          10,
        )
        const productsInfo = (popularProductsResponse.data?.data?.popularClothes
          ?.content || []) as PopularProduct[]

        // 로그인 안 한 경우 likedIds = 빈 Set
        const likedIds = new Set(
          wishlistProducts.map((item: LikedProduct) => item.productId),
        )

        const productsWithLikes: PopularProduct[] = productsInfo.map(
          (product: PopularProduct) => ({
            ...product,
            liked: likedIds.has(product.productId), // true/false
          }),
        )

        setProducts(productsWithLikes)
      } catch (err) {
        console.error('데이터 로딩 중 오류:', err)
      }
    }

    if (activeSubKey) {
      loadData()
    }
  }, [activeSubKey, member])

  const handleProductClick = async (productId: string) => {
    try {
      const response = await getProductDetail(productId)

      if (response.success && response.data) {
        const clothesData: ClothesData = {
          productId: response.data.productId,
          productBrand: response.data.productBrand,
          productName: response.data.productName,
          productPrice: response.data.productPrice,
          productImageUrl: response.data.productImageUrl,
          productUrl: response.data.productUrl,
          styleList: response.data.styleList,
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

  // 모달에서 하트 상태 동기화
  const handleModalLikeChange = (productId: string, isLiked: boolean) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.productId === productId ? { ...p, liked: isLiked } : p,
      ),
    )
  }

  // 찜하기 및 취소하기, 세션 스토리지에 상품 id 저장하기
  const onToggleLike = async (id: string) => {
    if (!member) {
      setShowLoginToast(true)
      return
    }

    const response = await addToWishlist(id)
    if (response.status === 200) {
      // 하트 업데이트
      setProducts((prev) =>
        prev.map((p) => (p.productId === id ? { ...p, liked: !p.liked } : p)),
      )
    }

    const existingLogs: LikeActionLog[] = JSON.parse(
      sessionStorage.getItem('liked_products') || '[]',
    )

    // 해당 상품이 이미 찜 목록에 있는지 확인
    const isAlreadyLiked = existingLogs.some((log) => log.productId === id)

    const newLog: LikeActionLog = {
      userId: member?.memberId || 0,
      timestamp: new Date().toISOString(),
      actionType: 'like',
      productId: id,
      searchTerm: null,
    }

    // filter로 새로운 배열 반환하기 때문에 사용
    let updatedLogs: LikeActionLog[]

    if (!isAlreadyLiked) {
      updatedLogs = [...existingLogs, newLog]
    } else {
      updatedLogs = existingLogs.filter((log) => log.productId !== id)
    }

    // 로그를 세션 스토리지에 저장
    sessionStorage.setItem('liked_products', JSON.stringify(updatedLogs))

    // 찜한 상품이 5개 이상이면 서버에 저장
    if (updatedLogs.length >= 5) {
      try {
        await sendUserMetrics(updatedLogs)
        console.log('찜 목록이 5개가 되어 서버로 전송되었습니다.')
        // 저장 후 세션 스토리지 비우기 등 추가 로직
        sessionStorage.removeItem('liked_products')
      } catch (error) {
        console.error('서버 저장 중 오류 발생:', error)
      }
    }
  }

  return (
    <>
      {/* 하위 카테고리 버튼 */}
      <div css={subCategoryContainerStyle}>
        {ALL_SUBCATEGORIES.map((c) => {
          const isActive = c.key === activeSubKey
          return (
            <button
              key={c.key}
              css={[
                subCategoryButtonStyle,
                isActive && activeSubCategoryButtonStyle,
              ]}
              onClick={() => setActiveSubKey(c.key)}
              type="button"
            >
              {c.label}
            </button>
          )
        })}
      </div>
      <ul css={gridStyle}>
        {products.map((p) => (
          <ProductCard
            key={p.productId}
            product={p}
            onClick={handleProductClick}
            onToggleLike={onToggleLike}
          />
        ))}
      </ul>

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
    </>
  )
}

const gridStyle = css`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
`

const subCategoryContainerStyle = css`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-start;
  margin-bottom: 16px;
`

const subCategoryButtonStyle = css`
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 20px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s ease-in-out;

  &:hover {
    border-color: #333;
    color: #333;
    background: #f5f5f5;
  }
`

const activeSubCategoryButtonStyle = css`
  background: #333;
  color: #fff;
  border-color: #333;
`
