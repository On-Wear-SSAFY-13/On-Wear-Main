import styled from '@emotion/styled'

// 공통 검색 아이템 스타일 컴포넌트들
export const SearchItem = styled.div`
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

export const RankNumber = styled.div<{ isHovered: boolean }>`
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

export const SearchText = styled.div`
  font-size: 13px;
  color: #333;
`

export const ListContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

export const TwoColumnListContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 16px;
`

export const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

// 로딩 및 에러 상태 스타일
export const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
`

export const LoadingText = styled.div`
  font-size: 13px;
  color: #666;
`

export const ErrorContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px;
`

export const ErrorText = styled.div`
  font-size: 13px;
  color: #dc3545;
  text-align: center;
`

export const RetryButton = styled.button`
  padding: 4px 8px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background: #0056b3;
  }
`

// 공통 섹션 타이틀 스타일
export const SectionTitle = styled.h3`
  font-size: 14px;
  font-weight: 500;
  color: #666;
  margin: 0 0 8px 0;
`
