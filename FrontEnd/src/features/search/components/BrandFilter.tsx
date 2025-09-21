import { useState } from 'react'
import styled from '@emotion/styled'

interface BrandFilterProps {
  onBrandsChange: (brands: string[]) => void
  availableBrands: string[]
}

export default function BrandFilter({
  onBrandsChange,
  availableBrands,
}: BrandFilterProps) {
  const [selectedBrands, setSelectedBrands] = useState<Set<string>>(new Set())
  const [searchTerm, setSearchTerm] = useState('')

  // 검색어에 따라 브랜드 필터링
  const filteredBrands = availableBrands.filter((brand) =>
    brand.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleBrandToggle = (brand: string) => {
    const newSelectedBrands = new Set(selectedBrands)

    if (newSelectedBrands.has(brand)) {
      newSelectedBrands.delete(brand)
    } else {
      newSelectedBrands.add(brand)
    }

    setSelectedBrands(newSelectedBrands)
    onBrandsChange(Array.from(newSelectedBrands))
  }

  const handleSelectAll = () => {
    if (selectedBrands.size === filteredBrands.length) {
      // 모두 선택된 상태면 모두 해제
      setSelectedBrands(new Set())
      onBrandsChange([])
    } else {
      // 모두 선택
      const allBrands = new Set(filteredBrands)
      setSelectedBrands(allBrands)
      onBrandsChange(filteredBrands)
    }
  }

  const handleClearAll = () => {
    setSelectedBrands(new Set())
    onBrandsChange([])
  }

  return (
    <BrandFilterContainer>
      <FilterHeader>
        <FilterTitle>브랜드</FilterTitle>
        <FilterActions>
          <ActionButton onClick={handleSelectAll}>
            {selectedBrands.size === filteredBrands.length
              ? '전체 해제'
              : '전체 선택'}
          </ActionButton>
          <ActionButton onClick={handleClearAll}>초기화</ActionButton>
        </FilterActions>
      </FilterHeader>

      <SearchInput
        type="text"
        placeholder="브랜드 검색..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <BrandList>
        {filteredBrands.map((brand) => (
          <BrandItem key={brand}>
            <BrandCheckbox
              type="checkbox"
              id={`brand-${brand}`}
              checked={selectedBrands.has(brand)}
              onChange={() => handleBrandToggle(brand)}
            />
            <BrandLabel htmlFor={`brand-${brand}`}>{brand}</BrandLabel>
          </BrandItem>
        ))}
      </BrandList>

      {filteredBrands.length === 0 && searchTerm && (
        <NoResults>검색 결과가 없습니다.</NoResults>
      )}
    </BrandFilterContainer>
  )
}

const BrandFilterContainer = styled.div`
  padding: 16px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  background: white;
  margin-bottom: 16px;
`

const FilterHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`

const FilterTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0;
`

const FilterActions = styled.div`
  display: flex;
  gap: 8px;
`

const ActionButton = styled.button`
  padding: 4px 8px;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  background: white;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #f8f9fa;
    border-color: #adb5bd;
  }
`

const SearchInput = styled.input`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  font-size: 14px;
  margin-bottom: 12px;

  &:focus {
    outline: none;
    border-color: #6c757d;
    box-shadow: 0 0 0 2px rgba(108, 117, 125, 0.1);
  }
`

const BrandList = styled.div`
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 8px;
`

const BrandItem = styled.div`
  display: flex;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px solid #f8f9fa;

  &:last-child {
    border-bottom: none;
  }
`

const BrandCheckbox = styled.input`
  margin-right: 8px;
  cursor: pointer;
`

const BrandLabel = styled.label`
  font-size: 14px;
  color: #333;
  cursor: pointer;
  flex: 1;
`

const NoResults = styled.div`
  text-align: center;
  color: #666;
  font-size: 14px;
  padding: 20px;
`
