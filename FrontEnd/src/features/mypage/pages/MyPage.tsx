import React, { useState } from 'react'
import styled from '@emotion/styled'
import defaultMannequinImage from '@/common/assets/default_mannequin2.png'
import defaultMannequinImage1 from '@/common/assets/default_mannequin.png'
import defaultMannequinImage3 from '@/common/assets/default_mannequin3.png'
import defaultMannequinImage4 from '@/common/assets/default_mannequin4.png'
import clothingImage from '@/common/assets/의류_예시이미지_1.webp'
import codiImage from '@/common/assets/코디_예시이미지_1.webp'
import {
  ModelViewer,
  ActionButtons,
  TabButtons,
  CategoryTabs,
  HybridScrollGrid,
  UploadModal,
} from '@/features/mypage/components'

const MyPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'wishlist' | 'mycodi'>('wishlist')
  const [activeCategory, setActiveCategory] = useState<
    '전체' | '상의' | '하의'
  >('전체')
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [mannequinImage, setMannequinImage] = useState<string>(
    defaultMannequinImage,
  )
  const [isDragOver, setIsDragOver] = useState(false)
  const [currentAvatarIndex, setCurrentAvatarIndex] = useState(0)
  const [savedCodiImages, setSavedCodiImages] = useState<string[]>([])

  // 아바타 이미지 배열
  const avatarImages = [
    defaultMannequinImage,
    defaultMannequinImage1,
    defaultMannequinImage3,
    defaultMannequinImage4,
  ]

  // 찜 목록 더미 데이터
  const wishlistItems = Array.from({ length: 120 }, (_, index) => ({
    id: index + 1,
    image: clothingImage,
    type: index % 3 === 0 ? 'top' : index % 3 === 1 ? 'bottom' : 'clothing',
  }))

  // 내 코디 목록 더미 데이터
  const myCodiItems = Array.from({ length: 120 }, (_, index) => ({
    id: index + 1,
    image: index < savedCodiImages.length ? savedCodiImages[index] : codiImage,
    type: index % 3 === 0 ? 'top' : index % 3 === 1 ? 'bottom' : 'codi',
  }))

  const handleTabClick = (tab: 'wishlist' | 'mycodi') => {
    setActiveTab(tab)
    setActiveCategory('전체') // 탭 변경 시 카테고리 초기화
  }

  const handleCategoryClick = (category: '전체' | '상의' | '하의') => {
    setActiveCategory(category)
  }

  const handleUploadClick = () => {
    setShowUploadModal(true)
  }

  const handleUploadModalClose = () => {
    setShowUploadModal(false)
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      processUploadedFile(file)
    }
  }

  const processUploadedFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string
        setMannequinImage(imageUrl)
        console.log('업로드된 파일:', file)
      }
      reader.readAsDataURL(file)
      setShowUploadModal(false)
    } else {
      alert('이미지 파일만 업로드할 수 있습니다.')
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      processUploadedFile(files[0])
    }
  }

  const handleSaveClick = () => {
    // 현재 마네킹 이미지를 저장된 코디 목록에 추가
    setSavedCodiImages((prev) => {
      const newImages = [mannequinImage, ...prev]
      return newImages.slice(0, 10) // 최대 10개까지만 저장
    })

    // 내코디 목록 탭으로 자동 전환하여 사용자가 저장된 결과를 확인할 수 있도록 함
    setActiveTab('mycodi')

    alert('코디가 저장되었습니다!')
  }

  // 모델 뷰어 핸들러들
  const handleLeftArrow = () => {
    const newIndex =
      currentAvatarIndex === 0
        ? avatarImages.length - 1
        : currentAvatarIndex - 1
    setCurrentAvatarIndex(newIndex)
    setMannequinImage(avatarImages[newIndex])
  }

  const handleRightArrow = () => {
    const newIndex =
      currentAvatarIndex === avatarImages.length - 1
        ? 0
        : currentAvatarIndex + 1
    setCurrentAvatarIndex(newIndex)
    setMannequinImage(avatarImages[newIndex])
  }

  const handleThumbnailClick = (index: number) => {
    setCurrentAvatarIndex(index)
    setMannequinImage(avatarImages[index])
  }

  return (
    <MyPageContainer>
      <MainContent>
        <ModelSection>
          <ModelViewer
            mannequinImage={mannequinImage}
            currentAvatarIndex={currentAvatarIndex}
            avatarImages={avatarImages}
            onLeftArrow={handleLeftArrow}
            onRightArrow={handleRightArrow}
            onThumbnailClick={handleThumbnailClick}
          />
          <ActionButtons
            onUploadClick={handleUploadClick}
            onSaveClick={handleSaveClick}
          />
        </ModelSection>

        <SidePanel>
          <TabButtons activeTab={activeTab} onTabClick={handleTabClick} />

          <CategoryTabs
            activeCategory={activeCategory}
            onCategoryClick={handleCategoryClick}
          />

          <HybridScrollGrid
            items={activeTab === 'wishlist' ? wishlistItems : myCodiItems}
            activeTab={activeTab}
            activeCategory={activeCategory}
          />
        </SidePanel>
      </MainContent>

      <UploadModal
        showUploadModal={showUploadModal}
        isDragOver={isDragOver}
        onClose={handleUploadModalClose}
        onFileUpload={handleFileUpload}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      />
    </MyPageContainer>
  )
}

const MyPageContainer = styled.div`
  width: 100%; /* 전체 너비 사용 */
  height: calc(100vh - 76px); /* 헤더 높이를 뺀 전체 뷰포트 높이 */
  margin: 0;
  background-color: #ffffff;
  border: none; /* 테두리 완전 제거 */
  border-radius: 0; /* 모서리 둥글기 제거 */
  overflow: hidden;
  position: relative;

  @media (max-width: 1200px) {
    width: 100%;
    height: calc(100vh - 76px);
  }

  @media (max-width: 768px) {
    width: 100%;
    height: calc(100vh - 76px);
  }
`

const MainContent = styled.div`
  display: flex;
  width: 100%;
  height: 100%; /* 부모 컨테이너의 높이를 그대로 사용 */

  @media (max-width: 768px) {
    flex-direction: column;
    height: 100%;
  }
`

const ModelSection = styled.div`
  width: 48%;
  display: flex;
  flex-direction: column;
  padding: 12px 20px;
  gap: 12px;
  position: relative;

  @media (max-width: 768px) {
    width: 100%;
    padding: 10px 16px;
    align-items: center;
  }
`

const SidePanel = styled.div`
  width: 52%;
  display: flex;
  flex-direction: column;
  padding: 12px 20px 100px 20px; /* 하단에 PageInfo를 위한 공간 추가 */
  background-color: #ffffff;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 12px;
    bottom: 100px; /* PageInfo 공간 제외 */
    width: 1px;
    background-color: #d0d0d0;
  }

  @media (max-width: 768px) {
    width: 100%;
    padding: 10px 16px 90px 16px; /* 모바일에서도 하단 공간 확보 */

    &::before {
      left: 20px;
      right: 20px;
      top: 0;
      bottom: auto;
      height: 1px;
      width: auto;
    }
  }
`

export default MyPage
