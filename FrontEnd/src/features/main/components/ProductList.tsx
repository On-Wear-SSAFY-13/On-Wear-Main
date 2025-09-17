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

export default function ProductList({ category }: { category: string }) {
  const [products, setProducts] = useState<PopularProduct[]>([])
  const [selectedProduct, setSelectedProduct] = useState<ClothesData | null>(
    null,
  )
  const [wishlist, setWishlist] = useState<LikedProduct[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { member } = useAuthStore()
  console.log(wishlist)
  useEffect(() => {
    const loadData = async () => {
      try {
        // 찜 목록을 먼저 불러오기
        const wishlistResponse = await getWishlist()
        const wishlistProducts = wishlistResponse.data.data
        setWishlist(wishlistProducts)

        // 찜 목록을 불러온 후에 상품 목록을 불러오기
        const popularProductsResponse = await getPopularProducts(
          category,
          0,
          10,
        )
        const productsInfo =
          popularProductsResponse.data?.data?.popularClothes?.content || []

        // 찜 목록을 기반으로 liked 상태를 업데이트
        const likedIds = new Set(
          wishlistProducts.map((item: PopularProduct) => item.productId),
        )
        const productsWithLikes = productsInfo.map(
          (product: PopularProduct) => ({
            ...product,
            liked: likedIds.has(product.productId),
          }),
        )
        setProducts(productsWithLikes)
      } catch (err) {
        console.error('데이터 로딩 중 오류:', err)
      }
    }

    loadData()
  }, [category]) // `wishlist` 상태를 제거하고 `category`만 의존성 배열에 둡니다.
  // // 찜 목록 조회
  // const fetchWishlist = useCallback(async () => {
  //   try {
  //     const response = await getWishlist()
  //     const wishlistProducts = response.data.data
  //     setWishlist(wishlistProducts)
  //   } catch (err) {
  //     setError('찜 목록을 불러오지 못했어요.')
  //     console.error('Error fetching wishlist products:', err)
  //   }
  // }, [])

  // // 인기 상품 불러오기
  // const fetchProducts = useCallback(async () => {
  //   try {
  //     const response = await getPopularProducts(category, 0, 10)
  //     const productsInfo = response.data?.data?.popularClothes?.content || []
  //     const likedIds = new Set(wishlist.map((item) => item.productId))
  //     const productsWithLikes = productsInfo.map((product: PopularProduct) => ({
  //       ...product,
  //       liked: likedIds.has(product.productId),
  //     }))
  //     setProducts(productsWithLikes)
  //   } catch (err) {
  //     console.error('Error fetching popular products:', err)
  //   }
  // }, [category, wishlist])

  // useEffect(() => {
  //   fetchProducts()
  // }, [fetchProducts])

  // useEffect(() => {
  //   fetchWishlist()
  // }, [fetchWishlist])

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

  // 찜하기 및 취소하기, 세션 스토리지에 상품 id 저장하기
  const onToggleLike = async (id: string) => {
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
        />
      )}
    </>
  )
}

const gridStyle = css`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
`
