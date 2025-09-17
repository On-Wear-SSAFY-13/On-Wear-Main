/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import ClothesImage from '@/common/clothes_detail/components/ClothesImage'
import ClothesInfo from '@/common/clothes_detail/components/ClothesInfo'
import {
  getProductDetail,
  toggleProductLike,
} from '@/common/clothes_detail/apis/clothesDetailApi'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'

type ClothesDetailModalProps = {
  open: boolean
  onClose: () => void
  data: ClothesData
}

export default function ClothesDetailModal({
  open,
  onClose,
  data,
}: ClothesDetailModalProps) {
  const navigate = useNavigate()
  const [productDetail, setProductDetail] = useState<ClothesData | null>(null)
  const [isLiked, setIsLiked] = useState(false)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProductDetail = useCallback(async () => {
    try {
      setIsDetailLoading(true)
      setError(null)

      const response = await getProductDetail(data.productId)
      if (response.success && response.data) {
        const productData: ClothesData = {
          productId: response.data.productId,
          productBrand: response.data.productBrand,
          productName: response.data.productName,
          productPrice: response.data.productPrice,
          productUrl: response.data.productUrl,
          styleList: response.data.styleList,
          productImageUrl: response.data.productImageUrl,
          liked: response.data.isLiked,
        }
        setProductDetail(productData)
        setIsLiked(response.data.isLiked)
      } else {
        setError(response.message || '상품 정보를 불러오는데 실패했습니다.')
        // API 실패 시 전달받은 데이터 사용
        setProductDetail(data)
      }
    } catch (err) {
      console.error('상품 상세 정보 조회 실패:', err)
      setError('상품 정보를 불러오는데 실패했습니다.')
      // API 실패 시 전달받은 데이터 사용
      setProductDetail(data)
    } finally {
      setIsDetailLoading(false)
    }
  }, [data])

  // 모달이 열릴 때 상품 상세 정보 가져오기
  useEffect(() => {
    if (open && data.productId) {
      fetchProductDetail()
    }
  }, [open, data.productId, fetchProductDetail])

  const handleToggleLike = async () => {
    try {
      const response = await toggleProductLike(data.productId)

      if (response.success) {
        setIsLiked(!isLiked)
      }
    } catch (err) {
      console.error('찜하기 토글 실패:', err)
    }
  }

  const handleTryOn = () => {
    // 모달 닫기
    onClose()
    // 마이페이지로 이동
    navigate('/mypage')
  }

  if (!open) return null

  const displayData = productDetail || data

  return (
    <div css={backdropStyle} onClick={onClose}>
      <div css={containerStyle} onClick={(e) => e.stopPropagation()}>
        <button css={closeButtonStyle} onClick={onClose}>
          ✕
        </button>

        {isDetailLoading ? (
          <div css={loadingStyle}>상품 정보를 불러오는 중...</div>
        ) : error ? (
          <div css={errorStyle}>{error}</div>
        ) : (
          <>
            {/* 좌측: 이미지 */}
            <section css={leftSectionStyle}>
              <ClothesImage
                src={displayData.productImageUrl}
                alt={displayData.productName}
              />
            </section>

            {/* 우측: 정보 */}
            <section css={rightSectionStyle}>
              <ClothesInfo
                brand={displayData.productBrand}
                name={displayData.productName}
                price={displayData.productPrice}
                productUrl={displayData.productUrl}
                tags={displayData.styleList || []}
                liked={isLiked}
                onToggleLike={handleToggleLike}
                onTryOn={handleTryOn}
              />
            </section>
          </>
        )}
      </div>
    </div>
  )
}

const backdropStyle = css`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 50;
`

const containerStyle = css`
  background: #fff;
  border-radius: 16px;
  max-width: 700px;
  width: 90%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  padding: 24px;
  position: relative;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`

const closeButtonStyle = css`
  position: absolute;
  top: 12px;
  right: 12px;
  border: none;
  background: transparent;
  font-size: 20px;
  cursor: pointer;
`

const leftSectionStyle = css`
  /* 좌측 섹션 스타일 */
`

const rightSectionStyle = css`
  /* 우측 섹션 스타일 */
`

const loadingStyle = css`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  font-size: 16px;
  color: #666;
`

const errorStyle = css`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  font-size: 16px;
  color: #e03131;
`
