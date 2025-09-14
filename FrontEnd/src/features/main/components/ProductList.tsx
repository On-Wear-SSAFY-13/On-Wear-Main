/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import ProductCard from '@/common/components/ProductCard'
import { useNavigate } from 'react-router-dom'
import { addToWishlist } from '@/features/recommend/apis/RecommendApis'

// type ProductListProps = {
//   category: string
// }

// type Product = {
//   id: number
//   name: string
//   brand: string
//   price: number
//   imageUrl: string
//   liked: boolean
// }

const dummyProducts = [
  {
    id: 1,
    category: 'top',
    name: '베이직 라운드 니트',
    brand: 'Minimalist Co.',
    price: 49000,
    imageUrl:
      'https://via.placeholder.com/300x400/f0e4d9/333333?text=Product+1',
    liked: false,
  },
  {
    id: 2,
    category: 'pants',
    name: '슬림핏 데님 팬츠',
    brand: 'Urban Style',
    price: 68000,
    imageUrl:
      'https://via.placeholder.com/300x400/c7d3d9/333333?text=Product+2',
    liked: true,
  },
  {
    id: 3,
    category: 'top',
    name: '오버사이즈 후드티',
    brand: 'Comfy Wear',
    price: 55000,
    imageUrl:
      'https://via.placeholder.com/300x400/e3e3e3/333333?text=Product+3',
    liked: false,
  },
  {
    id: 4,
    category: 'outer',
    name: '클래식 트렌치 코트',
    brand: 'Heritage Label',
    price: 189000,
    imageUrl:
      'https://via.placeholder.com/300x400/a3b18a/ffffff?text=Product+4',
    liked: false,
  },
  {
    id: 5,
    category: 'pants',
    name: '와이드 슬랙스',
    brand: 'Modern Fit',
    price: 72000,
    imageUrl:
      'https://via.placeholder.com/300x400/9b9b9b/ffffff?text=Product+5',
    liked: false,
  },
  {
    id: 6,
    category: 'outer',
    name: '롱 가디건',
    brand: 'Cozy Moments',
    price: 85000,
    imageUrl:
      'https://via.placeholder.com/300x400/d4a373/ffffff?text=Product+6',
    liked: true,
  },
  {
    id: 7,
    category: 'top',
    name: '스트라이프 셔츠',
    brand: 'Stripe Co.',
    price: 45000,
    imageUrl:
      'https://via.placeholder.com/300x400/8d99ae/ffffff?text=Product+7',
    liked: false,
  },
  {
    id: 8,
    category: 'bottom',
    name: '플리츠 스커트',
    brand: 'Chic Look',
    price: 58000,
    imageUrl:
      'https://via.placeholder.com/300x400/edae49/ffffff?text=Product+8',
    liked: false,
  },
  {
    id: 9,
    category: 'outer',
    name: '숏패딩',
    brand: 'Winter Warm',
    price: 125000,
    imageUrl:
      'https://via.placeholder.com/300x400/2b2d42/ffffff?text=Product+9',
    liked: false,
  },
  {
    id: 10,
    category: 'top',
    name: '스탠다드 맨투맨',
    brand: 'Everyday Comfort',
    price: 39000,
    imageUrl:
      'https://via.placeholder.com/300x400/4a4e69/ffffff?text=Product+10',
    liked: true,
  },
  {
    id: 11,
    category: 'outer',
    name: '캐시미어 블렌드 코트',
    brand: 'Luxury Finds',
    price: 350000,
    imageUrl:
      'https://via.placeholder.com/300x400/8c7c7c/ffffff?text=Product+11',
    liked: false,
  },
  {
    id: 12,
    category: 'top',
    name: '하프넥 니트 스웨터',
    brand: 'Simple Mood',
    price: 52000,
    imageUrl:
      'https://via.placeholder.com/300x400/96acb7/ffffff?text=Product+12',
    liked: true,
  },
  {
    id: 13,
    category: 'bottom',
    name: '레더 미니 스커트',
    brand: 'Edge Style',
    price: 78000,
    imageUrl:
      'https://via.placeholder.com/300x400/5d4a4a/ffffff?text=Product+13',
    liked: false,
  },
  {
    id: 14,
    category: 'top',
    name: '코듀로이 셔츠',
    brand: 'Vintage Look',
    price: 65000,
    imageUrl:
      'https://via.placeholder.com/300x400/b85d38/ffffff?text=Product+14',
    liked: false,
  },
  {
    id: 15,
    category: 'outer',
    name: '플리스 집업',
    brand: 'Warmth Co.',
    price: 43000,
    imageUrl:
      'https://via.placeholder.com/300x400/7a937a/ffffff?text=Product+15',
    liked: true,
  },
  {
    id: 16,
    category: 'pants',
    name: '조거 팬츠',
    brand: 'Urban Active',
    price: 59000,
    imageUrl:
      'https://via.placeholder.com/300x400/606c38/ffffff?text=Product+16',
    liked: false,
  },
  {
    id: 17,
    category: 'outer',
    name: '체크 블레이저',
    brand: 'Formal Line',
    price: 155000,
    imageUrl:
      'https://via.placeholder.com/300x400/5f4b66/ffffff?text=Product+17',
    liked: false,
  },
  {
    id: 18,
    category: 'hot',
    name: '니트 비니',
    brand: 'Headwear House',
    price: 28000,
    imageUrl:
      'https://via.placeholder.com/300x400/a8dadc/333333?text=Product+18',
    liked: false,
  },
  {
    id: 19,
    category: 'season',
    name: '미니멀 크로스백',
    brand: 'Simplicity',
    price: 95000,
    imageUrl:
      'https://via.placeholder.com/300x400/3a5a40/ffffff?text=Product+19',
    liked: false,
  },
  {
    id: 20,
    category: 'top',
    name: '숏 슬리브 티셔츠',
    brand: 'Daily Fit',
    price: 22000,
    imageUrl:
      'https://via.placeholder.com/300x400/1d3557/ffffff?text=Product+20',
    liked: true,
  },
]

export default function ProductList({ category }: { category: string }) {
  const products = dummyProducts.filter((p) => p.category === category)
  const navigate = useNavigate()
  const onClick = (id: number) => {
    navigate(`/products/detail/${id}`)
  }

  const onToggleLike = (id: number) => {
    addToWishlist(id)
  }
  return (
    <ul css={gridStyle}>
      {products.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          onClick={onClick}
          onToggleLike={onToggleLike}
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
