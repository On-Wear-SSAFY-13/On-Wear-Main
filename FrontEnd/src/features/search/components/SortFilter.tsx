import { useState } from 'react'
import styled from '@emotion/styled'

export type SortOption = 'name-asc' | 'name-desc' | 'price-high' | 'price-low'

interface SortFilterProps {
  onSortChange: (sortOption: SortOption | null) => void
}

export default function SortFilter({ onSortChange }: SortFilterProps) {
  const [selectedSort, setSelectedSort] = useState<SortOption | null>(null)

  const handleSortSelect = (sortOption: SortOption) => {
    if (selectedSort === sortOption) {
      // 이미 선택된 정렬이면 해제
      setSelectedSort(null)
      onSortChange(null)
    } else {
      // 새로운 정렬 선택
      setSelectedSort(sortOption)
      onSortChange(sortOption)
    }
  }

  const sortOptions = [
    { key: 'name-asc' as SortOption, label: '이름순 (가나다)' },
    { key: 'name-desc' as SortOption, label: '이름순 (하파타)' },
    { key: 'price-high' as SortOption, label: '고가순' },
    { key: 'price-low' as SortOption, label: '저가순' },
  ]

  return (
    <SortButtons>
      {sortOptions.map((option) => (
        <SortButton
          key={option.key}
          isActive={selectedSort === option.key}
          onClick={() => handleSortSelect(option.key)}
        >
          {option.label}
        </SortButton>
      ))}
    </SortButtons>
  )
}

const SortButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`

const SortButton = styled.button<{ isActive: boolean }>`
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
