import styled from '@emotion/styled'
import ProductCard from '@/common/components/ProductCard'
import {
  convertSearchProductToProduct,
  type SearchProduct,
} from '@/features/search/apis/searchApi'

interface ProductGridProps {
  products: SearchProduct[]
  loading: boolean
  error: string | null
  hasMore: boolean
  onProductClick: (productId: string) => void
  onToggleLike: (productId: string) => void
  onLoadMore: () => void
}

export default function ProductGrid({
  products,
  loading,
  error,
  hasMore,
  onProductClick,
  onToggleLike,
  onLoadMore,
}: ProductGridProps) {
  if (loading && products.length === 0) {
    return (
      <LoadingContainer>
        <LoadingText>검색 중...</LoadingText>
      </LoadingContainer>
    )
  }

  if (error) {
    return (
      <ErrorContainer>
        <ErrorText>{error}</ErrorText>
      </ErrorContainer>
    )
  }

  if (products.length === 0) {
    return (
      <NoResults>
        <NoResultsText>검색 결과가 없습니다</NoResultsText>
        <NoResultsText>다른 검색어로 시도해보세요</NoResultsText>
      </NoResults>
    )
  }

  return (
    <>
      <ProductGridContainer>
        {products.map((product) => (
          <ProductCard
            key={product.productId}
            product={convertSearchProductToProduct(product)}
            onClick={() => onProductClick(product.productId)}
            onToggleLike={onToggleLike}
          />
        ))}
      </ProductGridContainer>

      {hasMore && products.length > 0 && (
        <LoadMoreContainer>
          <LoadMoreButton onClick={onLoadMore} disabled={loading}>
            {loading ? '로딩 중...' : '더보기'}
          </LoadMoreButton>
        </LoadMoreContainer>
      )}
    </>
  )
}

const ProductGridContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 40px;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 600px) {
    grid-template-columns: repeat(1, 1fr);
  }
`

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
`

const LoadingText = styled.p`
  font-size: 16px;
  color: #666;
`

const ErrorContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
`

const ErrorText = styled.p`
  font-size: 16px;
  color: #dc3545;
`

const NoResults = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  text-align: center;
`

const NoResultsText = styled.p`
  font-size: 16px;
  color: #666;
  margin: 8px 0;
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
  border-radius: 6px;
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
