import { useState, useEffect } from 'react'
import styled from '@emotion/styled'

interface StyleFilterProps {
  onStylesChange: (styles: string[]) => void
  availableStyles: string[]
  selectedStyles?: string[] // 현재 선택된 스타일들
}

export default function StyleFilter({
  onStylesChange,
  availableStyles,
  selectedStyles = [],
}: StyleFilterProps) {
  const [internalSelectedStyles, setInternalSelectedStyles] = useState<
    Set<string>
  >(new Set())

  // prop으로 받은 selectedStyles와 내부 상태 동기화
  const currentSelectedStyles =
    selectedStyles.length > 0 ? new Set(selectedStyles) : internalSelectedStyles

  // prop이 변경될 때 내부 상태 동기화
  useEffect(() => {
    if (selectedStyles.length > 0) {
      setInternalSelectedStyles(new Set(selectedStyles))
    } else {
      setInternalSelectedStyles(new Set())
    }
  }, [selectedStyles])

  const handleStyleToggle = (style: string) => {
    const newSelectedStyles = new Set(currentSelectedStyles)

    if (newSelectedStyles.has(style)) {
      newSelectedStyles.delete(style)
    } else {
      newSelectedStyles.add(style)
    }

    setInternalSelectedStyles(newSelectedStyles)
    onStylesChange(Array.from(newSelectedStyles))
  }

  const handleSelectAll = () => {
    if (currentSelectedStyles.size === availableStyles.length) {
      // 모두 선택된 상태면 모두 해제
      setInternalSelectedStyles(new Set())
      onStylesChange([])
    } else {
      // 모두 선택
      const allStyles = new Set(availableStyles)
      setInternalSelectedStyles(allStyles)
      onStylesChange(availableStyles)
    }
  }

  return (
    <StyleFilterContainer>
      <FilterHeader>
        <FilterTitle>스타일</FilterTitle>
        <FilterActions>
          <ActionButton onClick={handleSelectAll}>
            {selectedStyles.length === availableStyles.length
              ? '전체 해제'
              : '전체 선택'}
          </ActionButton>
        </FilterActions>
      </FilterHeader>

      <StyleGrid>
        {availableStyles.map((style) => (
          <StyleTag
            key={style}
            isSelected={currentSelectedStyles.has(style)}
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
  border: 1px solid #007bff;
  border-radius: 4px;
  background: white;
  color: #007bff;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #007bff;
    color: white;
    border-color: #0056b3;
  }
`

const StyleGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`

const StyleTag = styled.button<{ isSelected: boolean }>`
  padding: 6px 12px;
  border: 1px solid ${(props) => (props.isSelected ? '#007bff' : '#e9ecef')};
  border-radius: 16px;
  background: ${(props) => (props.isSelected ? '#007bff' : 'white')};
  color: ${(props) => (props.isSelected ? 'white' : '#666')};
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #007bff;
    color: ${(props) => (props.isSelected ? 'white' : '#007bff')};
    background: ${(props) => (props.isSelected ? '#0056b3' : '#f8f9fa')};
  }
`
