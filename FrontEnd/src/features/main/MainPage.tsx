/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState } from 'react'
import MainMenu from '@/features/main/components/MainMenu'
import Categories from '@/features/main/components/Categories'
import CategoryDetail from '@/features/main/components/CategoryDetail'

import sampleClothesImage from '@/common/assets/의류_예시이미지_1.webp'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'
import CodiDetailModal from '@/common/clothes_detail/pages/CodiDetailModal'
import sampleCodiTopImage from '@/common/assets/coditop.webp'
import sampleCodiBottomImage from '@/common/assets/codibottom.webp'

// API 연결 전 임시 데이터
const tempClothesData: ClothesData[] = [
  {
    id: '1',
    brand: '햄햄부기햄',
    name: "진모's 후디",
    price: 69000,
    imageUrl: sampleClothesImage,
    tags: ['스트릿', '오버사이즈/루즈핏', '캐주얼'],
    productUrl: 'https://musinsa',
  },
]

// 코디 더미 데이터
const sampleCodiData = {
  id: 'codi-1',
  upper: {
    id: 'upper-1',
    brand: '햄햄부기햄',
    name: '진모’s 스페샬 샤츠',
    price: 69000,
    productUrl: 'https://musinsa',
    tags: ['스트릿', '오버사이즈/루즈핏', '캐주얼'],
    imageUrl: sampleCodiTopImage,
  },
  lower: {
    id: 'lower-1',
    brand: '햄햄부기햄',
    name: '진모’s 조거팬츠',
    price: 59000,
    productUrl: 'https://musinsa',
    tags: ['캐주얼', '코튼', '데일리'],
    imageUrl: sampleCodiBottomImage,
  },
}

export default function MainPage() {
  const [open, setOpen] = useState(false)
  const [upperLiked, setUpperLiked] = useState(false)
  const [lowerLiked, setLowerLiked] = useState(false)

  return (
    <main css={pageStyle}>
      <section>
        <MainMenu />
      </section>

      <div>
        <Categories />
      </div>

      <section>
        <CategoryDetail clothes={tempClothesData} />
      </section>

      {/* 임시 코디 모달 열기 버튼 */}
      <section>
        <button onClick={() => setOpen(true)} css={testButtonStyle}>
          코디 상세 모달 열기 (임시)
        </button>
      </section>

      {/* 코디 상세 모달 */}
      <CodiDetailModal
        open={open}
        onClose={() => setOpen(false)}
        data={sampleCodiData}
        upperLiked={upperLiked}
        lowerLiked={lowerLiked}
        onToggleUpperLike={() => setUpperLiked((prev) => !prev)}
        onToggleLowerLike={() => setLowerLiked((prev) => !prev)}
        onTryOn={() => console.log('시착하기')}
      />
    </main>
  )
}

const pageStyle = css`
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 0 48px 0; /* 하단 패딩만 유지 - 헤더는 GlobalStyles body padding-top으로 처리 */
`

const testButtonStyle = css`
  margin-top: 24px;
  padding: 12px 16px;
  background: #007bff;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: #0056b3;
  }
`

// const containerStyle = css`
//   overflow:auto;
//   scroll-snap-type: y mandatory;
// `

// const scrollAreaStyle = css`
//   scroll-snap-align: start;
// `
