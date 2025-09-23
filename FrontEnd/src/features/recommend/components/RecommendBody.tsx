/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import '@emotion/react'
import { useState, useCallback, useEffect } from 'react'
import ProductCard from '@/common/components/ProductCard'
import ProductCardSkeleton from '@/common/components/ProductCardSkeleton'
import Spinner from '@/common/components/Spinner'
import ClothesDetailModal from '@/common/clothes_detail/pages/ClothesDetailModal'
import {
  addToWishlist,
  getRecommendedProducts,
  getWishlist,
  sendUserMetrics,
} from '@/features/recommend/apis/RecommendApis'
import { getProductDetail } from '@/common/clothes_detail/apis/clothesDetailApi'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'
import { useAuthStore } from '@/common/auth'
import NeedLoginToast from '@/common/components/NeedLoginToast'

type Product = {
  productId: string
  productName: string
  productBrand: string
  productPrice: number
  productImageUrl: string
  productUrl: string
  styleList: Array<string>
  liked: boolean
}

type LikedProduct = {
  productId: string
  productUrl: string
  productCategory: string
}

type LikeActionLog = {
  userId: number
  timestamp: string
  actionType: 'like' | 'unlike'
  productId: string | null
  searchTerm: string | null
}

export default function RecommendBody() {
  const { member } = useAuthStore()
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<ClothesData | null>(
    null,
  )
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showLoginToast, setShowLoginToast] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // 찜 목록 조회
  const fetchWishlist = useCallback(async () => {
    try {
      const response = await getWishlist()
      const wishlistProducts = response.data.data
      return wishlistProducts
    } catch (err) {
      console.error('Error fetching wishlist products:', err)
      return []
    }
  }, [])

  // 상품 불러오기
  const fetchProducts = useCallback(async () => {
    setIsLoading(true)
    try {
      const wishlist = await fetchWishlist()
      const response = await getRecommendedProducts(0, 100)
      const { recommended_products } = response.data.result

      const likedIds = new Set(
        wishlist.map((item: LikedProduct) => item.productId),
      )
      const productsWithLikes = recommended_products.map(
        (product: Product) => ({
          ...product,
          liked: likedIds.has(product.productId),
        }),
      )

      setProducts(productsWithLikes)
      setIsLoading(false)
    } catch (err) {
      console.error('Error fetching recommended products:', err)
      setIsLoading(false)
    }
  }, [fetchWishlist])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  // 찜하기, 찜한 상품 정보(id) 세션 저장
  const onToggleLike = async (id: string) => {
    if (!member) {
      setShowLoginToast(true)
      return
    }

    const response = await addToWishlist(id)
    if (response.status === 200) {
      setProducts((prev) =>
        prev.map((p: Product) =>
          p.productId === id ? { ...p, liked: !p.liked } : p,
        ),
      )
    }

    const existingLogs: LikeActionLog[] = JSON.parse(
      sessionStorage.getItem('liked_products') || '[]',
    )

    const isAlreadyLiked = existingLogs.some((log) => log.productId === id)

    const newLog: LikeActionLog = {
      userId: member?.memberId || 0,
      timestamp: new Date().toISOString(),
      actionType: 'like',
      productId: id,
      searchTerm: null,
    }

    let updatedLogs: LikeActionLog[]

    if (!isAlreadyLiked) {
      updatedLogs = [...existingLogs, newLog]
    } else {
      updatedLogs = existingLogs.filter((log) => log.productId !== id)
    }

    sessionStorage.setItem('liked_products', JSON.stringify(updatedLogs))

    if (updatedLogs.length >= 5) {
      try {
        await sendUserMetrics(updatedLogs)
        console.log('찜 목록이 5개가 되어 서버로 전송되었습니다.')
        sessionStorage.removeItem('liked_products')
      } catch (error) {
        console.error('서버 저장 중 오류 발생:', error)
      }
    }
  }

  const handleProductClick = async (productId: string) => {
    try {
      const response = await getProductDetail(productId)
      if (response.success && response.data) {
        const d = response.data
        const clothesData: ClothesData = {
          productId: d.productId,
          productBrand: d.productBrand,
          productName: d.productName,
          productPrice: d.productPrice,
          productImageUrl: d.productImageUrl,
          productUrl: d.productUrl,
          styleList: d.styleList,
          liked: d.isLiked,
        }
        setSelectedProduct(clothesData)
        setIsModalOpen(true)
        return
      }
    } catch (err) {
      console.warn('상품 상세 API 실패, 목록 데이터로 대체합니다.', err)
    }

    // 폴백: 현재 목록에서 동일 상품을 찾아 모달 표시
    const found = products.find((p) => p.productId === productId)
    if (found) {
      const fallback: ClothesData = {
        productId: found.productId,
        productBrand: found.productBrand,
        productName: found.productName,
        productPrice: found.productPrice,
        productImageUrl: found.productImageUrl,
        productUrl: found.productUrl,
        styleList: found.styleList,
        liked: found.liked,
      }
      setSelectedProduct(fallback)
      setIsModalOpen(true)
    } else {
      console.warn('상품 정보를 불러오지 못했어요')
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedProduct(null)
  }

  const handleModalLikeChange = (productId: string, isLiked: boolean) => {
    setProducts((prev) =>
      prev.map((p: Product) =>
        p.productId === productId ? { ...p, liked: isLiked } : p,
      ),
    )
  }

  return (
    <>
      <div css={mainContentStyle}>
        {isLoading ? (
          <>
            <ul css={gridStyle}>
              {Array(10)
                .fill(null)
                .map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
            </ul>
            <div css={spinnerOverlayStyle}>
              <Spinner />
            </div>
          </>
        ) : (
          <ul css={gridStyle}>
            {products.map((p) => (
              <ProductCard
                key={p.productId}
                product={p}
                onClick={() => handleProductClick(p.productId)}
                onToggleLike={onToggleLike}
              />
            ))}
          </ul>
        )}
      </div>
      <div css={rightContentStyle}>
        <div css={rightContentBoxStyle}>
          <div css={titleContainerStyle}>
            <span css={highlightStyle}>MY</span>
            <span css={titleStyle}>STYLE</span>
          </div>
          <p css={descStyle}>
            당신만의
            <br />
            <span css={gradientTextStyle}>맞춤 스타일</span>로<br />
            추천해드려요
          </p>
          <div css={decorStyle}>
            <span css={circleStyle} />
            <span css={lineStyle} />
          </div>
        </div>
      </div>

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

const mainContentStyle = css`
  width: 80%;
  height: calc(100vh - 40px);
  overflow-y: scroll;
  padding: 0 20px;

  &::-webkit-scrollbar {
    width: 10px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.1);
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border: 2px solid transparent;
    background-clip: padding-box;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.5);
    border: 2px solid transparent;
    background-clip: padding-box;
  }
`

const rightContentStyle = css`
  width: 20%;
  height: calc(100vh - 40px);
  background: #072bed;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Montserrat', sans-serif;
`

const rightContentBoxStyle = css`
  padding: 40px;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  position: relative;
`

const titleContainerStyle = css`
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 24px;
`

const highlightStyle = css`
  font-size: 48px;
  font-weight: 800;
  color: #a8e840;
  letter-spacing: -1px;
`

const titleStyle = css`
  font-size: 48px;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: -1px;
`

const descStyle = css`
  font-size: 24px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.5;
  margin: 0;
`

const gradientTextStyle = css`
  color: #a8e840;
  font-weight: 800;
  position: relative;
  z-index: 1;
`

const decorStyle = css`
  position: absolute;
  bottom: 40px;
  left: 40px;
  display: flex;
  align-items: center;
  gap: 16px;
`

const circleStyle = css`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #a8e840;
  box-shadow: 0 0 10px rgba(168, 232, 64, 0.5);
`

const lineStyle = css`
  width: 40px;
  height: 2px;
  background: linear-gradient(90deg, #a8e840, rgba(168, 232, 64, 0.3));
`

const gridStyle = css`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  width: 100%;
  grid-template-columns: repeat(3, 1fr);
  gap: 0;
  transition: transform 0.5s ease-in-out;

  @media (max-width: 992px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`

const spinnerOverlayStyle = css`
  position: absolute;
  top: 50vh;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 1000;
  margin-top: -100px;
`
