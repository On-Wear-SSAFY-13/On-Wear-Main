import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from '@emotion/styled'
import PopularSearchList from '@/features/search/components/PopularSearchList'
import RecommSearchList from '@/features/search/components/RecommSearchList'

interface SearchModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    // localStorage에서 최근 검색어 불러오기
    const saved = localStorage.getItem('recentSearches')
    if (saved) {
      setRecentSearches(JSON.parse(saved))
    }
  }, [])

  // localStorage 변경 감지하여 최근 검색어 동기화
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('recentSearches')
      if (saved) {
        setRecentSearches(JSON.parse(saved))
      }
    }

    // 다른 탭에서의 변경 감지
    window.addEventListener('storage', handleStorageChange)

    // 같은 탭에서의 변경 감지를 위한 커스텀 이벤트
    window.addEventListener('recentSearchesUpdated', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('recentSearchesUpdated', handleStorageChange)
    }
  }, [])

  if (!isOpen) return null

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose()
    } else if (e.key === 'Enter' && searchQuery.trim()) {
      handleSearch()
    }
  }

  const handleSearch = (query?: string) => {
    const searchTerm = query || searchQuery.trim()
    if (searchTerm) {
      // 최근 검색어에 추가
      const newRecentSearches = [
        searchTerm,
        ...recentSearches.filter((s) => s !== searchTerm),
      ].slice(0, 5)
      setRecentSearches(newRecentSearches)
      localStorage.setItem('recentSearches', JSON.stringify(newRecentSearches))

      // 커스텀 이벤트 발생시켜 다른 컴포넌트에 알림
      window.dispatchEvent(new CustomEvent('recentSearchesUpdated'))

      navigate(`/search?q=${encodeURIComponent(searchTerm)}`)
      onClose()
    }
  }

  const handleDeleteRecentSearch = (
    searchToDelete: string,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation()
    const newRecentSearches = recentSearches.filter(
      (search) => search !== searchToDelete,
    )
    setRecentSearches(newRecentSearches)
    localStorage.setItem('recentSearches', JSON.stringify(newRecentSearches))

    // 커스텀 이벤트 발생시켜 다른 컴포넌트에 알림
    window.dispatchEvent(new CustomEvent('recentSearchesUpdated'))
  }

  return (
    <ModalOverlay onClick={handleOverlayClick} onKeyDown={handleKeyDown}>
      <ModalContent>
        <ModalHeader>
          <SearchInput
            type="text"
            placeholder="검색어를 입력하세요"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
          <CloseButton onClick={onClose}>×</CloseButton>
        </ModalHeader>

        <ModalBody>
          {searchQuery ? (
            <div>
              <SectionTitle>검색 결과</SectionTitle>
              <p>"{searchQuery}"에 대한 검색 결과가 여기에 표시됩니다.</p>
            </div>
          ) : (
            <>
              {/* 최근 검색어 */}
              {recentSearches.length > 0 && (
                <>
                  <SectionTitle>최근 검색어</SectionTitle>
                  <RecentSearches>
                    {recentSearches.map((search, index) => (
                      <RecentSearchTag
                        key={index}
                        onClick={() => handleSearch(search)}
                      >
                        <RecentSearchText>{search}</RecentSearchText>
                        <DeleteButton
                          onClick={(e) => handleDeleteRecentSearch(search, e)}
                        >
                          ×
                        </DeleteButton>
                      </RecentSearchTag>
                    ))}
                  </RecentSearches>
                </>
              )}

              <TwoColumnLayout>
                <Column>
                  <SectionTitle>추천 검색어</SectionTitle>
                  <RecommSearchList onSearch={handleSearch} />
                </Column>

                <Column>
                  <SectionTitle>실시간 순위</SectionTitle>
                  <PopularSearchList onSearch={handleSearch} />
                </Column>
              </TwoColumnLayout>
            </>
          )}
        </ModalBody>
      </ModalContent>
    </ModalOverlay>
  )
}

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 100px;
`

const ModalContent = styled.div`
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 70vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  animation: slideDown 0.2s ease-out;

  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`

const ModalHeader = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
`

const SearchInput = styled.input`
  flex: 1;
  border: none;
  outline: none;
  font-size: 16px;
  color: #333;
  background: transparent;

  &::placeholder {
    color: #999;
  }
`

const CloseButton = styled.div`
  font-size: 20px;
  color: #999;
  cursor: pointer;
  padding: 6px;
  border-radius: 4px;
  transition: all 0.2s ease;

  &:hover {
    color: #333;
    background-color: #f5f5f5;
    transform: scale(1.1);
  }
`

const ModalBody = styled.div`
  padding: 16px 20px;
`

const SectionTitle = styled.h3`
  font-size: 14px;
  font-weight: 500;
  color: #666;
  margin: 0 0 8px 0;
`

const TwoColumnLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
`

const Column = styled.div`
  display: flex;
  flex-direction: column;
`

const RecentSearches = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`

const RecentSearchTag = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 13px;
  color: #333;
  &:hover {
    background-color: #e9ecef;
    border-color: #dee2e6;
  }
`

const RecentSearchText = styled.span`
  font-size: 13px;
  color: #333;
`

const DeleteButton = styled.span`
  color: #666;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.2s ease;
  line-height: 1;
  &:hover {
    color: #ff6b6b;
  }
`
