import styled from '@emotion/styled'

interface SearchHeaderProps {
  query: string
  resultCount: number
}

export default function SearchHeader({
  query,
  resultCount,
}: SearchHeaderProps) {
  return (
    <SearchHeaderContainer>
      <SearchTitle>
        "{query}" 검색 결과 ({resultCount}개)
      </SearchTitle>
    </SearchHeaderContainer>
  )
}

const SearchHeaderContainer = styled.div`
  padding: 20px 0;
  border-bottom: 1px solid #e9ecef;
  margin-bottom: 20px;
  text-align: center;
`

const SearchTitle = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0;
`
