import styled from '@emotion/styled'
import { type SortOption } from '@/features/search/components/SortFilter'

interface ActiveFiltersProps {
  priceRanges: { min: number; max: number }[]
  selectedBrands: string[]
  selectedStyles: string[]
  wishlistOnly: boolean
  sortOptions: SortOption[]
  onRemovePriceRange: (index: number) => void
  onRemoveBrand: (index: number) => void
  onRemoveStyle: (index: number) => void
  onRemoveWishlist: () => void
  onRemoveSort: () => void
}

export default function ActiveFilters({
  priceRanges,
  selectedBrands,
  selectedStyles,
  wishlistOnly,
  sortOptions,
  onRemovePriceRange,
  onRemoveBrand,
  onRemoveStyle,
  onRemoveWishlist,
  onRemoveSort,
}: ActiveFiltersProps) {
  const hasActiveFilters =
    priceRanges.length > 0 ||
    selectedBrands.length > 0 ||
    selectedStyles.length > 0 ||
    wishlistOnly ||
    sortOptions.length > 0

  if (!hasActiveFilters) return null

  return (
    <ActiveFiltersContainer>
      <FilterLabel>적용된 필터:</FilterLabel>
      <FilterTags>
        {priceRanges.map((range, index) => (
          <FilterTag key={`price-${index}`}>
            가격: {range.min.toLocaleString()}~{range.max.toLocaleString()}원
            <RemoveFilterButton onClick={() => onRemovePriceRange(index)}>
              ×
            </RemoveFilterButton>
          </FilterTag>
        ))}
        {selectedBrands.map((brand, index) => (
          <FilterTag key={`brand-${index}`}>
            브랜드: {brand}
            <RemoveFilterButton onClick={() => onRemoveBrand(index)}>
              ×
            </RemoveFilterButton>
          </FilterTag>
        ))}
        {selectedStyles.map((style, index) => (
          <FilterTag key={`style-${index}`}>
            스타일: {style}
            <RemoveFilterButton onClick={() => onRemoveStyle(index)}>
              ×
            </RemoveFilterButton>
          </FilterTag>
        ))}
        {wishlistOnly && (
          <FilterTag>
            찜한 상품만
            <RemoveFilterButton onClick={onRemoveWishlist}>
              ×
            </RemoveFilterButton>
          </FilterTag>
        )}
        {sortOptions.map((sortOption, index) => (
          <FilterTag key={`sort-${index}`}>
            정렬:{' '}
            {(sortOption === 'name-asc' && '이름순 (가나다)') ||
              (sortOption === 'name-desc' && '이름순 (하파타)') ||
              (sortOption === 'price-high' && '고가순') ||
              (sortOption === 'price-low' && '저가순')}
            <RemoveFilterButton onClick={onRemoveSort}>×</RemoveFilterButton>
          </FilterTag>
        ))}
      </FilterTags>
    </ActiveFiltersContainer>
  )
}

const ActiveFiltersContainer = styled.div`
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
`

const FilterLabel = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: #666;
  margin-right: 12px;
`

const FilterTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
`

const FilterTag = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #007bff;
  color: white;
  border-radius: 16px;
  font-size: 13px;
  font-weight: 500;
`

const RemoveFilterButton = styled.button`
  background: none;
  border: none;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`
