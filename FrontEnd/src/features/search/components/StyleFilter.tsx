import { useState } from 'react'
import styled from '@emotion/styled'

interface StyleFilterProps {
  onStylesChange: (styles: string[]) => void
  availableStyles: string[]
}

export default function StyleFilter({
  onStylesChange,
  availableStyles,
}: StyleFilterProps) {
  const [selectedStyles, setSelectedStyles] = useState<Set<string>>(new Set())

  const handleStyleToggle = (style: string) => {
    const newSelectedStyles = new Set(selectedStyles)

    if (newSelectedStyles.has(style)) {
      newSelectedStyles.delete(style)
    } else {
      newSelectedStyles.add(style)
    }

    setSelectedStyles(newSelectedStyles)
    onStylesChange(Array.from(newSelectedStyles))
  }

  const handleSelectAll = () => {
    if (selectedStyles.size === availableStyles.length) {
      // 모두 선택된 상태면 모두 해제
      setSelectedStyles(new Set())
      onStylesChange([])
    } else {
      // 모두 선택
      const allStyles = new Set(availableStyles)
      setSelectedStyles(allStyles)
      onStylesChange(availableStyles)
    }
  }

  const handleClearAll = () => {
    setSelectedStyles(new Set())
    onStylesChange([])
  }

  return (
    <StyleFilterContainer>
      <FilterHeader>
        <FilterTitle>스타일</FilterTitle>
        <FilterActions>
          <ActionButton onClick={handleSelectAll}>
            {selectedStyles.size === availableStyles.length
              ? '전체 해제'
              : '전체 선택'}
          </ActionButton>
          <ActionButton onClick={handleClearAll}>초기화</ActionButton>
        </FilterActions>
      </FilterHeader>

      <StyleGrid>
        {availableStyles.map((style) => (
          <StyleTag
            key={style}
            isSelected={selectedStyles.has(style)}
            onClick={() => handleStyleToggle(style)}
          >
            {style}
          </StyleTag>
        ))}
      </StyleGrid>
    </StyleFilterContainer>
  )
}

const StyleFilterContainer = styled.div`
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

const StyleGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`

const StyleTag = styled.button<{ isSelected: boolean }>`
  padding: 6px 12px;
  border: 1px solid ${(props) => (props.isSelected ? '#6c757d' : '#e9ecef')};
  border-radius: 16px;
  background: ${(props) => (props.isSelected ? '#6c757d' : 'white')};
  color: ${(props) => (props.isSelected ? 'white' : '#666')};
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #6c757d;
    color: ${(props) => (props.isSelected ? 'white' : '#6c757d')};
    background: ${(props) => (props.isSelected ? '#5a6268' : '#f8f9fa')};
  }
`
