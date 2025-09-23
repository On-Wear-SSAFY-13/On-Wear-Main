import { useState } from 'react'
import styled from '@emotion/styled'
import PriceFilter from '@/features/search/components/PriceFilter'
import SortFilter, {
  type SortOption,
} from '@/features/search/components/SortFilter'
import BrandFilter from '@/features/search/components/BrandFilter'
import StyleFilter from '@/features/search/components/StyleFilter'

interface FilterSectionProps {
  priceRanges: { min: number; max: number }[]
  onPriceRangesChange: (ranges: { min: number; max: number }[]) => void
  selectedBrands: string[]
  onBrandsChange: (brands: string[]) => void
  selectedStyles: string[]
  onStylesChange: (styles: string[]) => void
  wishlistOnly: boolean
  onWishlistChange: (wishlistOnly: boolean) => void
  sortOption: SortOption | null
  onSortChange: (sortOption: SortOption | null) => void
  availableBrands: string[]
  availableStyles: string[]
}

export default function FilterSection({
  priceRanges,
  onPriceRangesChange,
  selectedBrands,
  onBrandsChange,
  selectedStyles,
  onStylesChange,
  wishlistOnly,
  onWishlistChange,
  sortOption,
  onSortChange,
  availableBrands,
  availableStyles,
}: FilterSectionProps) {
  const [activeFilter, setActiveFilter] = useState<
    'price' | 'brand' | 'style' | 'wishlist' | 'sort' | null
  >(null)

  return (
    <FilterSectionContainer>
      {/* 필터 탭 */}
      <FilterTabs>
        <FilterTab
          isActive={activeFilter === 'price'}
          onClick={() => {
            setActiveFilter(activeFilter === 'price' ? null : 'price')
            if (activeFilter !== 'price') {
              onWishlistChange(false) // 다른 탭 클릭 시 찜한 상품 필터 해제
            }
          }}
        >
          가격별 {priceRanges.length > 0 && `(${priceRanges.length})`}
        </FilterTab>
        <FilterTab
          isActive={activeFilter === 'brand'}
          onClick={() => {
            setActiveFilter(activeFilter === 'brand' ? null : 'brand')
            if (activeFilter !== 'brand') {
              onWishlistChange(false) // 다른 탭 클릭 시 찜한 상품 필터 해제
            }
          }}
        >
          브랜드별 {selectedBrands.length > 0 && `(${selectedBrands.length})`}
        </FilterTab>
        <FilterTab
          isActive={activeFilter === 'style'}
          onClick={() => {
            setActiveFilter(activeFilter === 'style' ? null : 'style')
            if (activeFilter !== 'style') {
              onWishlistChange(false) // 다른 탭 클릭 시 찜한 상품 필터 해제
            }
          }}
        >
          스타일별 {selectedStyles.length > 0 && `(${selectedStyles.length})`}
        </FilterTab>
        <FilterTab
          isActive={activeFilter === 'wishlist'}
          onClick={() => {
            if (activeFilter === 'wishlist') {
              // 이미 활성화된 경우: 필터 닫기
              setActiveFilter(null)
              onWishlistChange(false) // 찜한 상품 필터 해제
            } else {
              // 활성화되지 않은 경우: 필터 열고 찜한 상품만 보기 활성화
              setActiveFilter('wishlist')
              onWishlistChange(true)
            }
          }}
        >
          찜한 상품 {wishlistOnly && '(선택됨)'}
        </FilterTab>
        <FilterTab
          isActive={activeFilter === 'sort'}
          onClick={() => {
            setActiveFilter(activeFilter === 'sort' ? null : 'sort')
            if (activeFilter !== 'sort') {
              onWishlistChange(false) // 다른 탭 클릭 시 찜한 상품 필터 해제
            }
          }}
        >
          정렬 {sortOption && '(선택됨)'}
        </FilterTab>
      </FilterTabs>

      {/* 필터 컴포넌트들 */}
      {activeFilter === 'price' && (
        <PriceFilter
          onPriceRangesChange={onPriceRangesChange}
          priceRanges={priceRanges}
        />
      )}

      {activeFilter === 'brand' && (
        <BrandFilter
          onBrandsChange={onBrandsChange}
          availableBrands={availableBrands}
          selectedBrands={selectedBrands}
        />
      )}

      {activeFilter === 'style' && (
        <StyleFilter
          onStylesChange={onStylesChange}
          availableStyles={availableStyles}
          selectedStyles={selectedStyles}
        />
      )}

      {activeFilter === 'sort' && (
        <SortFilter onSortChange={onSortChange} sortOption={sortOption} />
      )}
    </FilterSectionContainer>
  )
}

const FilterSectionContainer = styled.div`
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
`

const FilterTabs = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
  justify-content: center;
`

const FilterTab = styled.button<{ isActive: boolean }>`
  padding: 8px 16px;
  border: 1px solid ${(props) => (props.isActive ? '#007bff' : '#e9ecef')};
  border-radius: 20px;
  background: ${(props) => (props.isActive ? '#007bff' : 'white')};
  color: ${(props) => (props.isActive ? 'white' : '#666')};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #007bff;
    color: ${(props) => (props.isActive ? 'white' : '#007bff')};
    background: ${(props) => (props.isActive ? '#0056b3' : '#f8f9fa')};
  }
`
