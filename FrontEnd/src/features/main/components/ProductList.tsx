/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import ProductCard from '@/common/components/ProductCard'
import ClothesDetailModal from '@/common/clothes_detail/pages/ClothesDetailModal'
import { useState, useCallback, useEffect } from 'react'
import { getPopularProducts } from '@/features/main/apis/mainApi'
import { addToWishlist } from '@/features/main/apis/mainApi'
import { getProductDetail } from '@/common/clothes_detail/apis/clothesDetailApi'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'

type PopularProduct = {
  productId: string
  productImageUrl: string
  productBrand: string
  productName: string
  productPrice: number
  liked: boolean | null
}

export default function ProductList({ category }: { category: string }) {
  const [products, setProducts] = useState<PopularProduct[]>([])
  const [selectedProduct, setSelectedProduct] = useState<ClothesData | null>(
    null,
  )
  const [isModalOpen, setIsModalOpen] = useState(false)

  const fetchProducts = useCallback(async () => {
    try {
      const response = await getPopularProducts(category, 0, 10)
      const productsInfo = response.data?.data?.popularClothes?.content || []
      setProducts(productsInfo)
    } catch (err) {
      console.error('Error fetching popular products:', err)
    }
  }, [category])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const handleProductClick = async (productId: string) => {
    try {
      const response = await getProductDetail(productId)

      if (response.success && response.data) {
        const clothesData: ClothesData = {
          id: response.data.productId,
          brand: response.data.productBrand,
          name: response.data.productName,
          price: response.data.productPrice,
          productUrl: response.data.productUrl,
          tags: response.data.styleList,
          imageUrl: response.data.productImageUrl,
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

  const transformedProducts = products.map((product) => ({
    id: product.productId,
    name: product.productName,
    brand: product.productBrand,
    price: product.productPrice,
    imageUrl: product.productImageUrl,
    liked: product.liked || null,
  }))

  const onToggleLike = (id: string) => async () => {
    try {
      const response = await addToWishlist(id)

      if (response.data?.success) {
        setProducts((prev) =>
          prev.map((product) =>
            product.productId === id
              ? { ...product, liked: !product.liked }
              : product,
          ),
        )
      }
    } catch (err) {
      console.error('찜하기 토글 실패:', err)
    }
  }

  return (
    <>
      <ul css={gridStyle}>
        {transformedProducts.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onClick={handleProductClick}
            onToggleLike={onToggleLike(p.id)}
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
