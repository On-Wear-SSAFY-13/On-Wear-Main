/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { createPortal } from 'react-dom'
import { useState, useEffect } from 'react'
import { Shirt } from 'lucide-react'
import CodiImages from '@/common/clothes_detail/components/CodiImages'
import CodiDetail from '@/common/clothes_detail/components/CodiInfo'
import { useAuthStore } from '@/common/auth'
import NeedLoginToast from '@/common/components/NeedLoginToast'
import { sendUserMetrics } from '@/common/clothes_detail/apis/clothesDetailApi'

type LikeActionLog = {
  userId: number
  timestamp: string
  actionType: 'like' | 'unlike'
  productId: string | null
  searchTerm: string | null
}
import PantsIcon from '@/common/assets/pants.svg'

type ClothesItem = {
  id: string
  brand: string
  name: string
  price: number
  productUrl: string
  tags?: string[]
  imageUrl: string
}

type CodiDetailData = {
  id: string
  upper?: ClothesItem
  lower?: ClothesItem
}

type CodiDetailModalProps = {
  open: boolean
  onClose: () => void
  data: CodiDetailData
  upperLiked: boolean
  lowerLiked: boolean
  onToggleUpperLike: () => void
  onToggleLowerLike: () => void
  onTryOn: () => void
}

export default function CodiDetailModal({
  open,
  onClose,
  data,
  upperLiked,
  lowerLiked,
  onToggleUpperLike,
  onToggleLowerLike,
  onTryOn,
}: CodiDetailModalProps) {
  const { isLoggedIn, member } = useAuthStore()
  const [viewMode, setViewMode] = useState<'upper' | 'lower'>('upper')
  const [showLoginToast, setShowLoginToast] = useState(false)

  // ESC 키로 모달 닫기
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        onClose()
      }
    }

    if (open) {
      document.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  // 로그인 체크 공통 함수
  const checkLoginAndExecute = (callback: () => void) => {
    if (!isLoggedIn) {
      setShowLoginToast(true)
      return
    }
    callback()
  }

  // 세션스토리지 로그 저장 공통 함수
  const saveLikeActionToSession = async (
    productId: string,
    isLiked: boolean,
  ) => {
    const existingLogs: LikeActionLog[] = JSON.parse(
      sessionStorage.getItem('liked_products') || '[]',
    )

    const newLog: LikeActionLog = {
      userId: member?.memberId || 0,
      timestamp: new Date().toISOString(),
      actionType: isLiked ? 'like' : 'unlike',
      productId: productId,
      searchTerm: null, // 코디 모달에서는 검색어 정보 없음
    }

    let updatedLogs: LikeActionLog[]

    if (isLiked) {
      // 찜하기: 로그 추가
      updatedLogs = [...existingLogs, newLog]
    } else {
      // 찜 취소: 해당 상품 로그 제거
      updatedLogs = existingLogs.filter((log) => log.productId !== productId)
    }

    // 로그를 세션 스토리지에 저장
    sessionStorage.setItem('liked_products', JSON.stringify(updatedLogs))

    // 찜한 상품이 5개 이상이면 서버에 저장
    if (updatedLogs.length >= 5) {
      try {
        await sendUserMetrics(updatedLogs)
        // 저장 후 세션 스토리지 비우기
        sessionStorage.removeItem('liked_products')
      } catch (error) {
        console.error('서버 저장 중 오류 발생:', error)
      }
    }
  }

  // 찜하기 핸들러 (로그인 체크 + 세션스토리지 저장 포함)
  const handleToggleUpperLike = () => {
    checkLoginAndExecute(async () => {
      await onToggleUpperLike()
      if (data.upper?.id) {
        await saveLikeActionToSession(data.upper.id, !upperLiked)
      }
    })
  }

  const handleToggleLowerLike = () => {
    checkLoginAndExecute(async () => {
      await onToggleLowerLike()
      if (data.lower?.id) {
        await saveLikeActionToSession(data.lower.id, !lowerLiked)
      }
    })
  }

  // 시착하기 핸들러 (로그인 체크 포함)
  const handleTryOn = () => checkLoginAndExecute(onTryOn)

  if (!open) return null

  const currentItem = viewMode === 'upper' ? data.upper : data.lower

  if (!currentItem) {
    return (
      <div css={backdropStyle} onClick={onClose}>
        <div css={containerStyle} onClick={(e) => e.stopPropagation()}>
          <button css={closeButtonStyle} onClick={onClose}>
            ✕
          </button>
          <p>
            선택한 {viewMode === 'upper' ? '상의' : '하의'} 정보가 없습니다.
          </p>
        </div>
      </div>
    )
  }

  return createPortal(
    <div css={backdropStyle} onClick={onClose}>
      <div css={containerStyle} onClick={(e) => e.stopPropagation()}>
        <button css={closeButtonStyle} onClick={onClose}>
          ✕
        </button>

        <section css={leftSectionStyle}>
          <CodiImages src={currentItem.imageUrl} alt={currentItem.name} />
          <div css={sliderContainerStyle}>
            <div css={sliderTrackStyle}>
              <div
                css={[
                  sliderThumbStyle,
                  viewMode === 'lower' && sliderThumbActiveStyle,
                ]}
              />
            </div>
            <button
              css={[
                sliderButtonStyle,
                viewMode === 'upper' && sliderButtonActiveStyle,
              ]}
              onClick={() => setViewMode('upper')}
            >
              <Shirt size={16} />
              {viewMode === 'upper' && <span>상의</span>}
            </button>
            <button
              css={[
                sliderButtonStyle,
                viewMode === 'lower' && sliderButtonActiveStyle,
              ]}
              onClick={() => setViewMode('lower')}
            >
              <img src={PantsIcon} alt="하의" width={16} height={16} />
              {viewMode === 'lower' && <span>하의</span>}
            </button>
          </div>
        </section>

        <section css={rightSectionStyle}>
          <CodiDetail
            brand={currentItem.brand}
            name={currentItem.name}
            price={currentItem.price}
            productUrl={currentItem.productUrl}
            tags={currentItem.tags}
            liked={viewMode === 'upper' ? upperLiked : lowerLiked}
            onToggleLike={
              viewMode === 'upper'
                ? handleToggleUpperLike
                : handleToggleLowerLike
            }
            onTryOn={handleTryOn}
          />
        </section>
      </div>

      {/* 로그인 필요 토스트 */}
      <NeedLoginToast
        show={showLoginToast}
        onClose={() => setShowLoginToast(false)}
        message="로그인이 필요합니다."
      />
    </div>,
    document.body,
  )
}

const backdropStyle = css`
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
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
  display: flex;
  flex-direction: column;
  align-items: center;
`

const sliderContainerStyle = css`
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 18px;
  padding: 3px;
  position: relative;
  margin-top: 16px;
  justify-content: center;
`

const sliderTrackStyle = css`
  position: absolute;
  top: 3px;
  left: 3px;
  right: 3px;
  bottom: 3px;
  background: transparent;
  border-radius: 15px;
  pointer-events: none;
`

const sliderThumbStyle = css`
  position: absolute;
  top: 0;
  left: 0;
  width: 60%; /* 50%에서 60%로 증가 */
  height: 100%;
  background: #fff;
  border-radius: 16px;
  transition: transform 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`

const sliderThumbActiveStyle = css`
  transform: translateX(66.67%); /* 60% 크기이므로 40%/60% = 66.67% 이동 */
`

const sliderButtonStyle = css`
  padding: 6px 12px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-weight: 600;
  font-size: 13px;
  color: #666;
  transition: color 0.3s ease;
  position: relative;
  z-index: 1;
  border-radius: 14px;
  min-width: 50px;
  display: flex;
  flex-direction: row; /* 가로 방향으로 변경 */
  align-items: center;
  gap: 4px;
  justify-content: center;
`

const sliderButtonActiveStyle = css`
  color: #333;
`
const rightSectionStyle = css`
  display: flex;
  flex-direction: column;
  justify-content: center;
`
