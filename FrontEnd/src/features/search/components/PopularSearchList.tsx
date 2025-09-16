import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from '@emotion/styled'

interface PopularSearchListProps {
  onSearch?: (query: string) => void
}

export default function PopularSearchList({
  onSearch,
}: PopularSearchListProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const navigate = useNavigate()

  const popularSearches = [
    '청바지',
    '니트',
    '코트',
    '스니커즈',
    '가방',
    '원피스',
    '셔츠',
    '후드티',
  ]

  const handleSearchClick = (searchTerm: string) => {
    if (onSearch) {
      onSearch(searchTerm)
    } else {
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`)
    }
  }

  // 좌측 열 (1~5순위)
  const leftColumnItems = popularSearches.slice(
    0,
    Math.ceil(popularSearches.length / 2),
  )

  // 우측 열 (6~10순위)
  const rightColumnItems = popularSearches.slice(
    Math.ceil(popularSearches.length / 2),
  )

  return (
    <ListContainer>
      <Column>
        {leftColumnItems.map((search, index) => (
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
      </Column>

      <Column>
        {rightColumnItems.map((search, index) => {
          const actualIndex = index + leftColumnItems.length
          return (
            <SearchItem
              key={actualIndex}
              onMouseEnter={() => setHoveredIndex(actualIndex)}
              onMouseLeave={() => setHoveredIndex(null)}
              onClick={() => handleSearchClick(search)}
            >
              <RankNumber isHovered={hoveredIndex === actualIndex}>
                {actualIndex + 1}
              </RankNumber>
              <SearchText>{search}</SearchText>
            </SearchItem>
          )
        })}
      </Column>
    </ListContainer>
  )
}

const ListContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 16px;
`

const Column = styled.div`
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
