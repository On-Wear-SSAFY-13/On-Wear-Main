/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import ProductCard from '@/common/components/ProductCard'
import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getPopularProducts } from '@/features/main/apis/mainApi'
import { addToWishlist } from '@/features/main/apis/mainApi'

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

  const fetchProducts = useCallback(async () => {
    try {
      const response = await getPopularProducts(category, 0, 10)
      const productsInfo = response.data.data.popularClothes.content
      setProducts(productsInfo)
    } catch (err) {
      console.error('Error fetching popular products:', err)
    }
  }, [category])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const navigate = useNavigate()
  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`)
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
    await addToWishlist(id)
  }

  return (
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
  )
}

const gridStyle = css`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
`
