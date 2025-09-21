import { useState } from 'react'
import styled from '@emotion/styled'
import PriceFilter from '@/features/search/components/PriceFilter'
import SortFilter, {
  type SortOption,
} from '@/features/search/components/SortFilter'
import BrandFilter from '@/features/search/components/BrandFilter'
import StyleFilter from '@/features/search/components/StyleFilter'
import WishlistFilter from '@/features/search/components/WishlistFilter'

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
          onClick={() =>
            setActiveFilter(activeFilter === 'price' ? null : 'price')
          }
        >
          가격별 {priceRanges.length > 0 && `(${priceRanges.length})`}
        </FilterTab>
        <FilterTab
          isActive={activeFilter === 'brand'}
          onClick={() =>
            setActiveFilter(activeFilter === 'brand' ? null : 'brand')
          }
        >
          브랜드별 {selectedBrands.length > 0 && `(${selectedBrands.length})`}
        </FilterTab>
        <FilterTab
          isActive={activeFilter === 'style'}
          onClick={() =>
            setActiveFilter(activeFilter === 'style' ? null : 'style')
          }
        >
          스타일별 {selectedStyles.length > 0 && `(${selectedStyles.length})`}
        </FilterTab>
        <FilterTab
          isActive={activeFilter === 'wishlist'}
          onClick={() =>
            setActiveFilter(activeFilter === 'wishlist' ? null : 'wishlist')
          }
        >
          찜한 상품 {wishlistOnly && '(선택됨)'}
        </FilterTab>
        <FilterTab
          isActive={activeFilter === 'sort'}
          onClick={() =>
            setActiveFilter(activeFilter === 'sort' ? null : 'sort')
          }
        >
          정렬 {sortOption && '(선택됨)'}
        </FilterTab>
      </FilterTabs>

      {/* 필터 컴포넌트들 */}
      {activeFilter === 'price' && (
        <PriceFilter onPriceRangesChange={onPriceRangesChange} />
      )}

      {activeFilter === 'brand' && (
        <BrandFilter
          onBrandsChange={onBrandsChange}
          availableBrands={availableBrands}
        />
      )}

      {activeFilter === 'style' && (
        <StyleFilter
          onStylesChange={onStylesChange}
          availableStyles={availableStyles}
        />
      )}

      {activeFilter === 'wishlist' && (
        <WishlistFilter onWishlistChange={onWishlistChange} />
      )}

      {activeFilter === 'sort' && <SortFilter onSortChange={onSortChange} />}
    </FilterSectionContainer>
  )
}

const FilterSectionContainer = styled.div`
  margin-bottom: 20px;
`

const FilterTabs = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  flex-wrap: wrap;
`

const FilterTab = styled.button<{ isActive: boolean }>`
  padding: 8px 16px;
  border: 1px solid ${(props) => (props.isActive ? '#6c757d' : '#e9ecef')};
  border-radius: 20px;
  background: ${(props) => (props.isActive ? '#6c757d' : 'white')};
  color: ${(props) => (props.isActive ? 'white' : '#666')};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #6c757d;
    color: ${(props) => (props.isActive ? 'white' : '#6c757d')};
    background: ${(props) => (props.isActive ? '#5a6268' : '#f8f9fa')};
  }
`
