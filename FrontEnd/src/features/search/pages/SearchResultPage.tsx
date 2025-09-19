import { useState, useRef, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import styled from '@emotion/styled'
import PopularSearchList from '@/features/search/components/PopularSearchList'
import RecommSearchList from '@/features/search/components/RecommSearchList'
import PriceFilter from '@/features/search/components/PriceFilter'
import SortFilter, {
  type SortOption,
} from '@/features/search/components/SortFilter'
import ProductCard from '@/common/components/ProductCard'
import ClothesDetailModal from '@/common/clothes_detail/pages/ClothesDetailModal'
import {
  searchProducts,
  getSearchHistory,
  deleteSearchHistory,
  convertSearchProductToProduct,
  type SearchProduct,
} from '@/features/search/apis/searchApi'

export default function SearchResultPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [activeFilter, setActiveFilter] = useState<'price' | 'sort' | null>(
    null,
  )
  const [priceRanges, setPriceRanges] = useState<
    { min: number; max: number }[]
  >([])
  const [sortOption, setSortOption] = useState<SortOption | null>(null)
  const [isSearchExpanded, setIsSearchExpanded] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const searchRef = useRef<HTMLDivElement>(null)

  // 검색 결과 관련 상태
  const [products, setProducts] = useState<SearchProduct[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [totalElements, setTotalElements] = useState(0)
  const [currentPage, setCurrentPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)

  // 모달 관련 상태
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<SearchProduct | null>(
    null,
  )

  const query = searchParams.get('q') || ''

  // 검색 API 호출
  const fetchSearchResults = async (
    keyword: string,
    page: number = 0,
    reset: boolean = true,
  ) => {
    if (!keyword.trim()) {
      setError('검색어를 입력해주세요.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await searchProducts({
        keyword: keyword.trim(),
        page,
        size: 20,
      })

      if (response.success) {
        const newProducts = response.data.content
        setTotalElements(response.data.totalElements)
        setHasMore(!response.data.last)
        setCurrentPage(page)

        if (reset) {
          setProducts(newProducts)
        } else {
          setProducts((prev) => [...prev, ...newProducts])
        }

        // 검색 결과가 없어도 에러가 아님
        setError(null)
      } else {
        setError(response.message || '검색에 실패했습니다.')
      }
    } catch (err: unknown) {
      console.error('Search error:', err)
      const error = err as {
        response?: { data?: { code?: number } }
        message?: string
        code?: string
      }

      if (error.response?.data?.code === -10400) {
        setError('검색어를 입력해주세요.')
      } else if (error.response?.data?.code === -10606) {
        // 검색 결과가 없는 것은 에러가 아님 - 빈 결과로 처리
        setProducts([])
        setTotalElements(0)
        setHasMore(false)
        setError(null)
      } else if (
        error.code === 'ERR_NETWORK' ||
        error.message?.includes('Network Error')
      ) {
        setError('네트워크 연결을 확인해주세요.')
      } else if (error.message?.includes('CORS')) {
        setError('서버 연결에 문제가 있습니다. 잠시 후 다시 시도해주세요.')
      } else {
        setError('검색 중 오류가 발생했습니다.')
      }
    } finally {
      setLoading(false)
    }
  }

  // 검색 기록 조회
  const fetchSearchHistory = async () => {
    try {
      const response = await getSearchHistory()
      if (response.success) {
        setRecentSearches(response.data.slice(0, 5)) // 최대 5개만 표시
      }
    } catch (err) {
      console.error('Failed to fetch search history:', err)
      setRecentSearches([])
    }
  }

  useEffect(() => {
    setSearchValue(query)

    // 검색어가 있으면 검색 실행
    if (query.trim()) {
      fetchSearchResults(query, 0, true)
    } else {
      setProducts([])
      setError(null)
      setTotalElements(0)
    }
  }, [query])

  useEffect(() => {
    // 컴포넌트 마운트 시 검색 기록 조회
    fetchSearchHistory()
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsSearchExpanded(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleSearch = (searchTerm: string) => {
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`)
      setIsSearchExpanded(false)
    }
  }

  const handleSearchInputClick = () => {
    setIsSearchExpanded(true)
    // 검색 드롭다운 열 때마다 최신 검색 기록 조회
    fetchSearchHistory()
  }

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value)
  }

  const handleSearchInputKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === 'Enter') {
      handleSearch(searchValue)
    }
  }

  const handleSearchFromDropdown = (searchTerm: string) => {
    handleSearch(searchTerm)
  }

  const handleDeleteRecentSearch = async (
    searchToDelete: string,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation()
    try {
      const response = await deleteSearchHistory(searchToDelete)
      if (response.success) {
        // 삭제 성공 시 로컬 상태에서도 제거
        setRecentSearches((prev) =>
          prev.filter((search) => search !== searchToDelete),
        )
        // 검색 기록 다시 조회 (뒤에 있던 검색어가 앞으로 올 수 있음)
        fetchSearchHistory()
      }
    } catch (err) {
      console.error('Failed to delete search history:', err)
    }
  }

  const handlePriceRangesChange = (ranges: { min: number; max: number }[]) => {
    setPriceRanges(ranges)
  }

  const handleSortChange = (sort: SortOption | null) => {
    setSortOption(sort)
  }

  // 상품 클릭 핸들러
  const handleProductClick = (productId: string) => {
    const product = products.find((p) => p.productId === productId)
    if (product) {
      setSelectedProduct(product)
      setIsModalOpen(true)
    }
  }

  // 모달 닫기 핸들러
  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedProduct(null)
  }

  // 찜하기 토글 핸들러
  const handleToggleLike = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.productId === productId ? { ...p, isLiked: !p.isLiked } : p,
      ),
    )
  }

  // 모달에서 찜하기 변경 핸들러
  const handleModalLikeChange = (productId: string, isLiked: boolean) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.productId === productId ? { ...p, isLiked: isLiked } : p,
      ),
    )
  }

  // 더보기 버튼 핸들러
  const handleLoadMore = () => {
    if (hasMore && !loading) {
      fetchSearchResults(query, currentPage + 1, false)
    }
  }

  // 검색어 지우기 핸들러
  const handleClearSearch = () => {
    setSearchValue('')
    navigate('/search')
  }

  return (
    <Container>
      {/* 검색바 */}
      <SearchBar ref={searchRef} isExpanded={isSearchExpanded}>
        <SearchInput
          type="text"
          value={searchValue}
          onClick={handleSearchInputClick}
          onChange={handleSearchInputChange}
          onKeyDown={handleSearchInputKeyDown}
          placeholder="검색어를 입력하세요"
        />
        {searchValue && (
          <ClearButton onClick={handleClearSearch}>×</ClearButton>
        )}
        <SearchIcon onClick={() => handleSearch(searchValue)}>🔍︎</SearchIcon>

        {isSearchExpanded && (
          <SearchDropdown>
            {/* 최근 검색어 */}
            {recentSearches.length > 0 && (
              <>
                <SectionTitle>최근 검색어</SectionTitle>
                <RecentSearches>
                  {recentSearches.map((search, index) => (
                    <RecentSearchTag
                      key={index}
                      onClick={() => handleSearchFromDropdown(search)}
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
                <RecommSearchList onSearch={handleSearchFromDropdown} />
              </Column>

              <Column>
                <SectionTitle>실시간 순위</SectionTitle>
                <PopularSearchList onSearch={handleSearchFromDropdown} />
              </Column>
            </TwoColumnLayout>
          </SearchDropdown>
        )}
      </SearchBar>

      {/* 검색 결과 헤더 */}
      <SearchHeader>
        <SearchTitle>
          "{query}" 검색 결과 ({totalElements}개)
        </SearchTitle>
      </SearchHeader>

      {/* 필터 탭 */}
      <FilterTabs>
        <FilterTab
          isActive={activeFilter === 'price'}
          onClick={() =>
            setActiveFilter(activeFilter === 'price' ? null : 'price')
          }
        >
          가격별
        </FilterTab>
        <FilterTab
          isActive={activeFilter === 'sort'}
          onClick={() =>
            setActiveFilter(activeFilter === 'sort' ? null : 'sort')
          }
        >
          정렬
        </FilterTab>
      </FilterTabs>

      {/* 가격 필터 */}
      {activeFilter === 'price' && (
        <PriceFilter onPriceRangesChange={handlePriceRangesChange} />
      )}

      {/* 정렬 필터 */}
      {activeFilter === 'sort' && (
        <SortFilter onSortChange={handleSortChange} />
      )}

      {/* 현재 적용된 필터 표시 */}
      {(priceRanges.length > 0 || sortOption) && (
        <ActiveFilters>
          <FilterLabel>적용된 필터:</FilterLabel>
          <FilterTags>
            {priceRanges.map((range, index) => (
              <FilterTag key={`price-${index}`}>
                가격: {range.min.toLocaleString()}~{range.max.toLocaleString()}
                원
                <RemoveFilterButton
                  onClick={() => {
                    const newRanges = priceRanges.filter((_, i) => i !== index)
                    setPriceRanges(newRanges)
                    handlePriceRangesChange(newRanges)
                  }}
                >
                  ×
                </RemoveFilterButton>
              </FilterTag>
            ))}
            {sortOption && (
              <FilterTag>
                정렬:{' '}
                {(sortOption === 'name-asc' && '이름순 (가나다)') ||
                  (sortOption === 'name-desc' && '이름순 (하파타)') ||
                  (sortOption === 'price-high' && '고가순') ||
                  (sortOption === 'price-low' && '저가순')}
                <RemoveFilterButton
                  onClick={() => {
                    setSortOption(null)
                    handleSortChange(null)
                  }}
                >
                  ×
                </RemoveFilterButton>
              </FilterTag>
            )}
          </FilterTags>
        </ActiveFilters>
      )}

      {/* 검색 결과 */}
      {loading && products.length === 0 ? (
        <LoadingContainer>
          <LoadingText>검색 중...</LoadingText>
        </LoadingContainer>
      ) : error ? (
        <ErrorContainer>
          <ErrorTitle>검색 오류</ErrorTitle>
          <ErrorText>{error}</ErrorText>
        </ErrorContainer>
      ) : products.length === 0 ? (
        <NoResults>
          <NoResultsTitle>검색 결과가 없습니다</NoResultsTitle>
          <NoResultsText>다른 검색어로 시도해보세요</NoResultsText>
        </NoResults>
      ) : (
        <>
          <ProductGrid>
            {products.map((product) => (
              <ProductCard
                key={product.productId}
                product={convertSearchProductToProduct(product)}
                onClick={handleProductClick}
                onToggleLike={handleToggleLike}
              />
            ))}
          </ProductGrid>

          {hasMore && (
            <LoadMoreContainer>
              <LoadMoreButton onClick={handleLoadMore} disabled={loading}>
                {loading ? '로딩 중...' : '더보기'}
              </LoadMoreButton>
            </LoadMoreContainer>
          )}
        </>
      )}

      {/* 상품 상세 모달 */}
      {selectedProduct && (
        <ClothesDetailModal
          open={isModalOpen}
          onClose={handleCloseModal}
          data={convertSearchProductToProduct(selectedProduct)}
          onLikeChange={handleModalLikeChange}
        />
      )}
    </Container>
  )
}

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`

const SearchBar = styled.div<{ isExpanded: boolean }>`
  position: relative;
  width: 100%;
  max-width: 600px;
  margin: 0 auto 30px;
  border: 2px solid ${(props) => (props.isExpanded ? '#007bff' : '#e9ecef')};
  border-radius: 25px;
  background: white;
  transition: border-color 0.2s ease;
`

const SearchInput = styled.input`
  width: 100%;
  padding: 12px 50px 12px 20px;
  border: none;
  border-radius: 25px;
  font-size: 16px;
  outline: none;
  background: transparent;
`

const ClearButton = styled.div`
  position: absolute;
  right: 45px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
  cursor: pointer;
  color: #999;
  transition: all 0.2s ease;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;

  &:hover {
    color: #333;
    background-color: #f5f5f5;
    transform: translateY(-50%) scale(1.1);
  }
`

const SearchIcon = styled.div`
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
  cursor: pointer;
  color: #666;
  transition: color 0.2s ease;

  &:hover {
    color: #007bff;
  }
`

const SearchDropdown = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  margin-top: 8px;
  padding: 20px;
`

const SectionTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
`

const RecentSearches = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
`

const RecentSearchTag = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #e9ecef;
    border-color: #dee2e6;
  }
`

const RecentSearchText = styled.span`
  font-size: 14px;
  color: #333;
`

const DeleteButton = styled.button`
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 107, 107, 0.1);
    color: #ff6b6b;
    transform: scale(1.1);
  }
`

const TwoColumnLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
`

const Column = styled.div`
  display: flex;
  flex-direction: column;
`

const SearchHeader = styled.div`
  margin-bottom: 30px;
  text-align: center;
`

const SearchTitle = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0;
`

const FilterTabs = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid #e9ecef;
`

const FilterTab = styled.button<{ isActive: boolean }>`
  padding: 12px 0;
  border: none;
  background: none;
  font-size: 16px;
  font-weight: 500;
  color: ${(props) => (props.isActive ? '#007bff' : '#666')};
  cursor: pointer;
  border-bottom: 2px solid
    ${(props) => (props.isActive ? '#007bff' : 'transparent')};
  transition: all 0.2s ease;

  &:hover {
    color: #007bff;
  }
`

const ActiveFilters = styled.div`
  margin-bottom: 20px;
  padding: 16px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
`

const FilterLabel = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: #495057;
  margin-bottom: 8px;
  display: block;
`

const FilterTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`

const FilterTag = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #6c757d;
  color: white;
  border-radius: 16px;
  font-size: 14px;
  font-weight: 500;
`

const RemoveFilterButton = styled.button`
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  padding: 0;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`

const NoResults = styled.div`
  text-align: center;
  padding: 60px 20px;
`

const NoResultsTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0 0 10px 0;
`

const NoResultsText = styled.p`
  font-size: 16px;
  color: #666;
  margin: 0;
`

const LoadingContainer = styled.div`
  text-align: center;
  padding: 60px 20px;
`

const LoadingText = styled.p`
  font-size: 16px;
  color: #666;
  margin: 0;
`

const ErrorContainer = styled.div`
  text-align: center;
  padding: 60px 20px;
`

const ErrorTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: #dc3545;
  margin: 0 0 10px 0;
`

const ErrorText = styled.p`
  font-size: 16px;
  color: #666;
  margin: 0;
`

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
`

const LoadMoreContainer = styled.div`
  text-align: center;
  margin-bottom: 40px;
`

const LoadMoreButton = styled.button`
  padding: 12px 24px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover:not(:disabled) {
    background: #0056b3;
  }

  &:disabled {
    background: #6c757d;
    cursor: not-allowed;
  }
`
