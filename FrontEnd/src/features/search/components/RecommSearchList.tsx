import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from '@emotion/styled'

interface RecommSearchListProps {
  onSearch?: (query: string) => void
}

export default function RecommSearchList({ onSearch }: RecommSearchListProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const navigate = useNavigate()

  const recommendedSearches = [
    '봄 코디 추천',
    '데이트룩',
    '캐주얼 스타일',
    '비즈니스 캐주얼',
    '주말 나들이룩',
  ]

  const handleSearchClick = (searchTerm: string) => {
    if (onSearch) {
      onSearch(searchTerm)
    } else {
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`)
    }
  }

  return (
    <ListContainer>
      {recommendedSearches.map((search, index) => (
        <SearchItem
          key={index}
          onMouseEnter={() => setHoveredIndex(index)}
          onMouseLeave={() => setHoveredIndex(null)}
          onClick={() => handleSearchClick(search)}
        >
          <RankNumber isHovered={hoveredIndex === index}>
            {index + 1}
          </RankNumber>
          <SearchText>{search}</SearchText>
        </SearchItem>
      ))}
    </ListContainer>
  )
}

const ListContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const SearchItem = styled.div`
  display: flex;
  align-items: center;
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s ease;

  &:hover {
    background-color: #f8f9fa;
    transform: translateX(2px);
  }
`

const RankNumber = styled.div<{ isHovered: boolean }>`
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #e9ecef;
  color: ${(props) => (props.isHovered ? '#333' : '#666')};
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  margin-right: 10px;
  flex-shrink: 0;
  transition: color 0.2s ease;
`

const SearchText = styled.div`
  font-size: 13px;
  color: #333;
`
