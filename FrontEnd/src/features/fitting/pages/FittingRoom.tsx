import React, { useState } from 'react'
import styled from '@emotion/styled'
import defaultMannequinImage from '../../../common/assets/default_mannequin2.png'
import defaultMannequinImage1 from '../../../common/assets/default_mannequin.png'
import defaultMannequinImage3 from '../../../common/assets/default_mannequin3.png'
import defaultMannequinImage4 from '../../../common/assets/default_mannequin4.png'
import clothingImage from '../../../common/assets/의류_예시이미지_1.webp'
import codiImage from '../../../common/assets/코디_예시이미지_1.webp'

const FittingRoom: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'wishlist' | 'mycodi'>('wishlist')
  const [currentPage, setCurrentPage] = useState(1)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [mannequinImage, setMannequinImage] = useState<string>(
    defaultMannequinImage,
  )
  const [isDragOver, setIsDragOver] = useState(false)
  const [currentAvatarIndex, setCurrentAvatarIndex] = useState(0)
  const [savedCodiImages, setSavedCodiImages] = useState<string[]>([])

  // 아바타 이미지 배열
  const avatarImages = [
    defaultMannequinImage1,
    defaultMannequinImage,
    defaultMannequinImage3,
    defaultMannequinImage4,
  ]

  const itemsPerPage = 12
  const maxPages = 10

  // 찜 목록 더미 데이터 (120개 - 10페이지)
  const wishlistItems = Array.from({ length: 120 }, (_, index) => ({
    id: index + 1,
    image: clothingImage,
    type: 'clothing',
  }))

  // 내 코디 목록 더미 데이터 (120개 - 10페이지)
  const myCodiItems = Array.from({ length: 120 }, (_, index) => ({
    id: index + 1,
    image: index < savedCodiImages.length ? savedCodiImages[index] : codiImage,
    type: 'codi',
  }))

  const getCurrentItems = () => {
    const items = activeTab === 'wishlist' ? wishlistItems : myCodiItems
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return items.slice(startIndex, endIndex)
  }

  const getTotalPages = () => {
    const items = activeTab === 'wishlist' ? wishlistItems : myCodiItems
    return Math.min(Math.ceil(items.length / itemsPerPage), maxPages)
  }

  const handleTabClick = (tab: 'wishlist' | 'mycodi') => {
    setActiveTab(tab)
    setCurrentPage(1) // 탭 변경 시 첫 페이지로 초기화
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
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

  const handleSaveClick = () => {
    // 현재 마네킹 이미지를 저장된 코디 목록에 추가
    setSavedCodiImages((prev) => {
      const newImages = [mannequinImage, ...prev]
      return newImages.slice(0, 10) // 최대 10개까지만 저장
    })

    // 내코디 목록 탭으로 자동 전환하여 사용자가 저장된 결과를 확인할 수 있도록 함
    setActiveTab('mycodi')
    setCurrentPage(1)

    alert('코디가 저장되었습니다!')
  }
  return (
    <FittingRoomContainer>
      <MainContent>
        <ModelSection>
          <ModelFrame>
            <ModelImage $imageUrl={mannequinImage} />
            <NavigationButtons>
              <LeftArrowButton onClick={handleLeftArrow}>
                <ArrowIcon>‹</ArrowIcon>
              </LeftArrowButton>
              <RightArrowButton onClick={handleRightArrow}>
                <ArrowIcon>›</ArrowIcon>
              </RightArrowButton>
            </NavigationButtons>
            <PhotoGallery>
              {avatarImages.map((image, index) => (
                <PhotoThumbnail
                  key={index}
                  $imageUrl={image}
                  $isActive={index === currentAvatarIndex}
                  onClick={() => {
                    setCurrentAvatarIndex(index)
                    setMannequinImage(avatarImages[index])
                  }}
                />
              ))}
            </PhotoGallery>
          </ModelFrame>
          <ActionButtons>
            <UploadButton onClick={handleUploadClick}>사진 업로드</UploadButton>
            <SaveButton onClick={handleSaveClick}>코디 저장</SaveButton>
          </ActionButtons>
        </ModelSection>

        <SidePanel>
          <TabContainer>
            <TabButtons>
              <Tab
                $active={activeTab === 'wishlist'}
                onClick={() => handleTabClick('wishlist')}
              >
                찜 목록
              </Tab>
              <Tab
                $active={activeTab === 'mycodi'}
                onClick={() => handleTabClick('mycodi')}
              >
                내 코디 목록
              </Tab>
            </TabButtons>
          </TabContainer>
          <ClothingGrid>
            {getCurrentItems().map((item) => (
              <ClothingItem key={item.id}>
                <ClothingImage
                  style={{
                    backgroundImage: `url(${item.image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                  }}
                />
              </ClothingItem>
            ))}
          </ClothingGrid>
          <Pagination>
            <PaginationButton
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
            >
              ‹
            </PaginationButton>
            {Array.from({ length: getTotalPages() }, (_, index) => (
              <PageNumber
                key={index + 1}
                $active={currentPage === index + 1}
                onClick={() => handlePageChange(index + 1)}
              >
                {index + 1}
              </PageNumber>
            ))}
            <PaginationButton
              disabled={currentPage === getTotalPages()}
              onClick={() => handlePageChange(currentPage + 1)}
            >
              ›
            </PaginationButton>
          </Pagination>
        </SidePanel>
      </MainContent>

      {showUploadModal && (
        <UploadModal>
          <ModalContent>
            <ModalHeader>
              <ModalTitle>사진 업로드</ModalTitle>
              <CloseButton onClick={handleUploadModalClose}>×</CloseButton>
            </ModalHeader>
            <UploadArea
              $isDragOver={isDragOver}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <FileInput
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                id="fileInput"
              />
              <UploadLabel htmlFor="fileInput">
                <UploadIcon>📁</UploadIcon>
                <UploadText>
                  {isDragOver
                    ? '파일을 여기에 놓으세요'
                    : '클릭하여 이미지를 선택하거나 파일을 드래그하세요'}
                </UploadText>
                <UploadSubtext>JPG, PNG 파일만 업로드 가능합니다</UploadSubtext>
              </UploadLabel>
            </UploadArea>
          </ModalContent>
        </UploadModal>
      )}
    </FittingRoomContainer>
  )
}

const FittingRoomContainer = styled.div`
  width: 100%; /* 전체 너비 사용 */
  height: 100vh; /* 전체 뷰포트 높이 - GlobalStyles에서 body padding-top으로 헤더 오프셋 처리 */
  margin: 0;
  background-color: #ffffff;
  border: none; /* 테두리 완전 제거 */
  border-radius: 0; /* 모서리 둥글기 제거 */
  overflow: hidden;
  position: relative;

  @media (max-width: 1200px) {
    width: 100%;
    height: auto;
    min-height: calc(100vh - 76px);
  }

  @media (max-width: 768px) {
    width: 100%;
    height: calc(100vh - 76px);
    min-height: auto;
  }
`

const MainContent = styled.div`
  display: flex;
  width: 100%;
  height: 100%; /* 부모 컨테이너의 높이를 그대로 사용 */
  min-height: 800px; /* 최소 높이 설정 */

  @media (max-width: 768px) {
    flex-direction: column;
    height: auto;
    min-height: calc(100vh - 76px);
  }
`

const ModelSection = styled.div`
  width: 48%;
  display: flex;
  flex-direction: column;
  padding: 20px;
  gap: 16px;
  position: relative;

  @media (max-width: 768px) {
    width: 100%;
    padding: 16px;
    align-items: center;
  }
`

const ModelFrame = styled.div`
  position: relative;
  width: 100%;
  height: calc(
    100vh - 200px
  ); /* 버튼을 위한 공간 확보 (헤더는 GlobalStyles에서 처리) */
  max-height: calc(100vh - 200px);
  background-color: #f8f8f8;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  margin-bottom: 16px;

  @media (max-width: 768px) {
    width: 280px;
    height: 390px;
  }

  @media (max-width: 480px) {
    width: calc(100vw - 32px);
    height: 400px;
  }
`

const ModelImage = styled.div<{ $imageUrl: string }>`
  width: 100%;
  height: 100%;
  background-image: url(${(props) => props.$imageUrl});
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
  border-radius: 8px;
`

const NavigationButtons = styled.div`
  position: absolute;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  pointer-events: none;
`

const LeftArrowButton = styled.button`
  width: 24px;
  height: 24px;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  pointer-events: all;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  &:hover {
    background: rgba(255, 255, 255, 1);
  }
`

const RightArrowButton = styled(LeftArrowButton)``

const ArrowIcon = styled.span`
  font-size: 16px;
  color: #404040;
  line-height: 1;
`

const PhotoGallery = styled.div`
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  z-index: 10;
`

const PhotoThumbnail = styled.div<{
  $isEmpty?: boolean
  $imageUrl?: string
  $isActive?: boolean
}>`
  width: 32px;
  height: 43px;
  background-color: ${(props) => (props.$isEmpty ? '#ffffff' : '#e0e0e0')};
  background-image: ${(props) =>
    props.$isEmpty
      ? 'none'
      : props.$imageUrl
        ? `url(${props.$imageUrl})`
        : `url(${defaultMannequinImage})`};
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  border: 2px solid
    ${(props) => (props.$isActive ? '#404040' : 'rgba(0, 0, 0, 0.69)')};
  border-radius: 5px;
  cursor: pointer;
  transition: border-color 0.2s ease;

  &:hover {
    border-color: #404040;
  }
`

const ActionButtons = styled.div`
  display: flex;
  gap: 17px;
  justify-content: center;
  margin-top: 16px;
  padding: 12px 0;
  position: sticky; /* 고정 위치로 항상 보이게 */
  bottom: 20px;
  z-index: 10;
`

const UploadButton = styled.button`
  width: 96px;
  height: 32px;
  background-color: #404040;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  font-family: 'Signika Negative', sans-serif;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;

  &:hover {
    background-color: #333333;
  }
`

const SaveButton = styled.button`
  width: 96px;
  height: 32px;
  background-color: #8c8c8c;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  font-family: 'Signika Negative', sans-serif;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;

  &:hover {
    background-color: #757575;
  }
`

const SidePanel = styled.div`
  width: 52%;
  display: flex;
  flex-direction: column;
  padding: 20px;
  background-color: #ffffff;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 20px;
    bottom: 20px;
    width: 1px;
    background-color: #d0d0d0;
  }

  @media (max-width: 768px) {
    width: 100%;
    padding: 16px;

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

const TabContainer = styled.div`
  margin-bottom: 12px;
`

const TabButtons = styled.div`
  display: flex;
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(237, 237, 237, 0.3);
  border-radius: 100px;
  padding: 4px;
  width: 202px;
  height: 33px;
  align-items: center;
`

const Tab = styled.button<{ $active?: boolean }>`
  flex: 1;
  height: 25px;
  border: none;
  border-radius: 100px;
  background: ${(props) => (props.$active ? '#ededed' : 'transparent')};
  color: ${(props) => (props.$active ? '#404040' : '#8c8c8c')};
  font-family: 'SF Pro', sans-serif;
  font-weight: ${(props) => (props.$active ? 590 : 510)};
  font-size: 10px;
  letter-spacing: ${(props) => (props.$active ? '-0.1px' : '0px')};
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: ${(props) =>
      props.$active ? '#ededed' : 'rgba(237, 237, 237, 0.3)'};
  }
`

const ClothingGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr); /* 4열로 설정 */
  grid-template-rows: repeat(3, 1fr); /* 3행으로 설정 */
  gap: 16px; /* 적절한 간격 */
  overflow-y: auto;
  flex: 1;
  height: calc(100vh - 250px); /* GlobalStyles에서 헤더 오프셋 처리 */
  max-height: 450px; /* 3행에 맞게 높이 조정 */
  padding: 16px;
  padding-right: 20px;
  align-items: stretch; /* 각 행의 높이를 균등하게 */
  justify-items: center;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: #a8a8a8;
  }

  @media (max-width: 768px) {
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(4, 1fr);
    gap: 14px;
    max-height: none;
    padding: 12px;
  }

  @media (max-width: 480px) {
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: repeat(6, 1fr);
    gap: 12px;
    padding: 8px;
  }
`

const ClothingItem = styled.div`
  width: 100%;
  max-width: 110px; /* 4열에 맞게 최대 크기 조정 */
  aspect-ratio: 82/120;
  border-radius: 13px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s ease;
  position: relative;
  display: flex;
  flex-shrink: 0; /* 크기 축소 방지 */
  box-sizing: border-box;

  &:hover {
    transform: scale(1.02); /* 겹침 방지를 위해 더 작은 확대 */
    z-index: 10;
  }
`

const ClothingImage = styled.div`
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #e8e8e8 0%, #d0d0d0 100%);
  background-image: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" fill="%23f0f0f0"/><path d="M20 15l5 5-5 5-5-5z" fill="%23ccc"/></svg>');
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover; /* 이미지가 컨테이너를 완전히 채우도록 설정 */
  border-radius: 13px;
  position: relative; /* 명시적인 positioning */
  display: block; /* 블록 레벨 요소 */
  box-sizing: border-box; /* 박스 모델 명시 */
  z-index: 1; /* 스택 순서 명시 */
`

const Pagination = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  padding-bottom: 16px;
`

const PaginationButton = styled.button`
  width: 32px;
  height: 32px;
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 16px;
  color: #666;
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    background: #f5f5f5;
    border-color: #999;
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`

const PageNumber = styled.button<{ $active?: boolean }>`
  width: 32px;
  height: 32px;
  border: 1px solid ${(props) => (props.$active ? '#404040' : '#ddd')};
  background: ${(props) => (props.$active ? '#404040' : '#fff')};
  color: ${(props) => (props.$active ? '#fff' : '#666')};
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 14px;
  font-weight: ${(props) => (props.$active ? '600' : '400')};
  transition: all 0.2s ease;

  &:hover {
    background: ${(props) => (props.$active ? '#333' : '#f5f5f5')};
    border-color: ${(props) => (props.$active ? '#333' : '#999')};
  }
`

const UploadModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  width: 400px;
  max-width: 90vw;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
`

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`

const ModalTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: #404040;
  margin: 0;
`

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  color: #666;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: #404040;
  }
`

const UploadArea = styled.div<{ $isDragOver?: boolean }>`
  border: 2px dashed ${(props) => (props.$isDragOver ? '#404040' : '#ddd')};
  border-radius: 8px;
  padding: 40px 20px;
  text-align: center;
  transition: all 0.2s ease;
  background-color: ${(props) =>
    props.$isDragOver ? 'rgba(64, 64, 64, 0.05)' : 'transparent'};

  &:hover {
    border-color: ${(props) => (props.$isDragOver ? '#404040' : '#999')};
    background-color: ${(props) =>
      props.$isDragOver ? 'rgba(64, 64, 64, 0.05)' : 'rgba(0, 0, 0, 0.02)'};
  }
`

const FileInput = styled.input`
  display: none;
`

const UploadLabel = styled.label`
  display: block;
  cursor: pointer;
`

const UploadIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
`

const UploadText = styled.div`
  font-size: 16px;
  font-weight: 500;
  color: #404040;
  margin-bottom: 8px;
`

const UploadSubtext = styled.div`
  font-size: 14px;
  color: #666;
`

export default FittingRoom
