/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState, useCallback, useEffect } from 'react'
import ProductCard from '@/common/components/ProductCard'
import ClothesDetailModal from '@/common/clothes_detail/pages/ClothesDetailModal'
import {
  getPopularProducts,
  type PopularProduct,
} from '@/features/hotitems/apis/hotItemsApi'
import { getProductDetail } from '@/common/clothes_detail/apis/clothesDetailApi'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'

type CategoryType = 'upper' | 'lower'

const UPPER_CATEGORIES = [
  { key: 'hoodie', label: '후드' },
  { key: 'knitSweater', label: '니트' },
  { key: 'longSleeve', label: '긴팔' },
  { key: 'manToManSweat', label: '맨투맨' },
  { key: 'piqueCollarTee', label: '폴로' },
  { key: 'shirtBlouse', label: '셔츠' },
  { key: 'shortSleeve', label: '반팔' },
  { key: 'sleevelessTee', label: '민소매' },
]

const LOWER_CATEGORIES = [
  { key: 'cotton', label: '면' },
  { key: 'denim', label: '데님' },
  { key: 'leggings', label: '레깅스' },
  { key: 'short', label: '반바지' },
  { key: 'suit', label: '정장' },
  { key: 'training', label: '트레이닝' },
]

export default function HotItemsPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryType>('upper')
  const [selectedSubCategory, setSelectedSubCategory] =
    useState<string>('hoodie')
  const [products, setProducts] = useState<PopularProduct[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [selectedProduct, setSelectedProduct] = useState<ClothesData | null>(
    null,
  )
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [, setLikedProducts] = useState<Set<string>>(new Set())

  const currentCategories =
    selectedCategory === 'upper' ? UPPER_CATEGORIES : LOWER_CATEGORIES

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await getPopularProducts(selectedSubCategory, page, 10)
      if (response.success && response.data) {
        setProducts(response.data.popularClothes.content)
        setTotalPages(response.data.popularClothes.totalPages)
      } else {
        setError(response.message || '상품을 불러오는데 실패했습니다.')
      }
    } catch (err) {
      console.error('Error fetching popular products:', err)
      setError('상품을 불러오는데 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }, [selectedSubCategory, page])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const handleCategoryChange = (category: CategoryType) => {
    setSelectedCategory(category)
    setPage(0)
    // 카테고리 변경 시 첫 번째 하위 카테고리로 설정
    const firstSubCategory = category === 'upper' ? 'hoodie' : 'cotton'
    setSelectedSubCategory(firstSubCategory)
  }

  const handleSubCategoryChange = (subCategory: string) => {
    setSelectedSubCategory(subCategory)
    setPage(0)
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

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handleToggleLike = (productId: string) => {
    setLikedProducts((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(productId)) {
        newSet.delete(productId)
      } else {
        newSet.add(productId)
      }
      return newSet
    })
  }

  return (
    <div css={containerStyle}>
      <h1 css={titleStyle}>인기 상품</h1>

      {/* 상의/하의 카테고리 탭 */}
      <div css={categoryTabsStyle}>
        <button
          css={[
            categoryTabStyle,
            selectedCategory === 'upper' && activeCategoryTabStyle,
          ]}
          onClick={() => handleCategoryChange('upper')}
        >
          상의
        </button>
        <button
          css={[
            categoryTabStyle,
            selectedCategory === 'lower' && activeCategoryTabStyle,
          ]}
          onClick={() => handleCategoryChange('lower')}
        >
          하의
        </button>
      </div>

      {/* 하위 카테고리 버튼들 */}
      <div css={subCategoryContainerStyle}>
        {currentCategories.map((category) => (
          <button
            key={category.key}
            css={[
              subCategoryButtonStyle,
              selectedSubCategory === category.key &&
                activeSubCategoryButtonStyle,
            ]}
            onClick={() => handleSubCategoryChange(category.key)}
          >
            {category.label}
          </button>
        ))}
      </div>

      {/* 로딩 및 에러 상태 */}
      {loading && <div css={loadingStyle}>로딩 중...</div>}
      {error && <div css={errorStyle}>{error}</div>}

      {/* 상품 리스트 */}
      {!loading && !error && (
        <>
          <div css={productGridStyle}>
            {products.map((product) => (
              <ProductCard
                key={product.productId}
                product={{
                  productId: product.productId,
                  productName: product.productName,
                  productBrand: product.productBrand,
                  productPrice: product.productPrice,
                  productImageUrl: product.productImageUrl,
                  liked: false,
                  productUrl: product.productUrl,
                  styleList: product.styleList || [],
                }}
                onClick={handleProductClick}
                onToggleLike={() => handleToggleLike(product.productId)}
              />
            ))}
          </div>

          {/* 페이지네이션 */}
          {totalPages > 1 && (
            <div css={paginationStyle}>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  css={[pageButtonStyle, page === i && activePageButtonStyle]}
                  onClick={() => handlePageChange(i)}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* 상품 상세 모달 */}
      {selectedProduct && (
        <ClothesDetailModal
          open={isModalOpen}
          onClose={handleCloseModal}
          data={selectedProduct}
        />
      )}
    </div>
  )
}

const containerStyle = css`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`

const titleStyle = css`
  font-size: 32px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 40px;
  color: #333;
`

const categoryTabsStyle = css`
  display: flex;
  justify-content: center;
  margin-bottom: 30px;
  border-bottom: 2px solid #f0f0f0;
`

const categoryTabStyle = css`
  padding: 12px 24px;
  border: none;
  background: transparent;
  font-size: 18px;
  font-weight: 600;
  color: #666;
  cursor: pointer;
  border-bottom: 3px solid transparent;
  transition: all 0.3s ease;

  &:hover {
    color: #333;
  }
`

const activeCategoryTabStyle = css`
  color: #333;
  border-bottom-color: #333;
`

const subCategoryContainerStyle = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-bottom: 30px;
`

const subCategoryButtonStyle = css`
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 20px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    border-color: #333;
    color: #333;
  }
`

const activeSubCategoryButtonStyle = css`
  background: #333;
  color: #fff;
  border-color: #333;
`

const loadingStyle = css`
  text-align: center;
  padding: 40px;
  font-size: 16px;
  color: #666;
`

const errorStyle = css`
  text-align: center;
  padding: 40px;
  font-size: 16px;
  color: #e03131;
`

const productGridStyle = css`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 40px;

  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 16px;
  }
`

const paginationStyle = css`
  display: flex;
  justify-content: center;
  gap: 8px;
`

const pageButtonStyle = css`
  padding: 8px 12px;
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 4px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    border-color: #333;
    color: #333;
  }
`

const activePageButtonStyle = css`
  background: #333;
  color: #fff;
  border-color: #333;
`
