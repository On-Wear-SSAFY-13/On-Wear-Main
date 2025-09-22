import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from '@emotion/styled'
import { AxiosError } from 'axios'
import { RefreshCw } from 'lucide-react'
import defaultMannequinImage from '@/common/assets/default_mannequin2.png'
import {
  ModelViewer,
  ActionButtons,
  TabButtons,
  CategoryTabs,
  HybridScrollGrid,
  UploadModal,
  TryOnLoadingModal,
} from '@/features/mypage/components'
import ClothesDetailModal from '@/common/clothes_detail/pages/ClothesDetailModal'
import CodiDetailModal from '@/common/clothes_detail/pages/CodiDetailModal'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'
import {
  getProductDetail,
  getLikedProducts,
  toggleProductLike,
} from '@/common/clothes_detail/apis/clothesDetailApi'
import { useWishlistStore } from '@/features/mypage/stores/wishlistStore'
import { useCoordinationStore } from '@/features/mypage/stores/coordinationStore'
import { type TabType, type CategoryType } from '@/features/mypage/types'
import {
  saveCoordination,
  validateCoordinationData,
} from '@/features/mypage/apis/saveCoordinationApi'
import {
  updateMannequin,
  deleteMannequin,
  getMannequins,
  type Mannequin,
} from '@/features/mypage/apis/mannequinApi'
import { tryOnClothes, type TryOnRequest } from '@/features/mypage/apis/tryOn'
import { useAuthStore } from '@/common/auth/stores/authStore'

const MyPage = () => {
  const navigate = useNavigate()

  // 디폴트 마네킹 이미지 체크 헬퍼 함수
  const isDefaultMannequinImage = (imageUrl: string) => {
    return (
      imageUrl === defaultMannequinImage ||
      imageUrl ===
        'https://myssafy.s3.us-east-1.amazonaws.com/mannequin/default_mannequin.png'
    )
  }

  // Auth store 연동
  const { isLoggedIn, member } = useAuthStore()

  // Wishlist store 연동
  const {
    wishlistItems: apiWishlistItems,
    rawWishlistData,
    isLoading: wishlistLoading,
    error: wishlistError,
    activeCategory: storeActiveCategory,
    fetchWishlist,
    setCategory,
    clearError: clearWishlistError,
  } = useWishlistStore()

  // Coordination store 연동
  const {
    coordinationItems: apiCoordinationItems,
    rawCoordinationData,
    isLoading: coordinationLoading,
    error: coordinationError,
    fetchCoordination,
    clearError: clearCoordinationError,
  } = useCoordinationStore()

  const [activeTab, setActiveTab] = useState<TabType>('wishlist')
  const [activeCategory, setActiveCategory] = useState<CategoryType>('전체')
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [mannequinImage, setMannequinImage] = useState<string>(
    defaultMannequinImage,
  )
  const [originalMannequinImage, setOriginalMannequinImage] = useState<string>(
    defaultMannequinImage,
  )
  // 원본 마네킹 이미지들을 저장하는 상태 (썸네일용)
  const [originalMannequinImages, setOriginalMannequinImages] = useState<
    string[]
  >([
    defaultMannequinImage,
    defaultMannequinImage,
    defaultMannequinImage,
    defaultMannequinImage,
  ])
  // 첫 시착 여부를 추적하는 상태
  const [isFirstTryOn, setIsFirstTryOn] = useState(true)
  const [isDragOver, setIsDragOver] = useState(false)

  // 코디 선택 관련 상태
  const [isSelectionMode, setIsSelectionMode] = useState(false)
  const [selectedItems, setSelectedItems] = useState<{
    upperId?: string
    lowerId?: string
  }>({})
  const [isSaving, setIsSaving] = useState(false)

  // 시착하기 관련 상태
  const [isTryingOn, setIsTryingOn] = useState(false)
  // 현재 시착된 상의/하의 추적
  const [currentTryOnItems, setCurrentTryOnItems] = useState<{
    upperId?: string
    lowerId?: string
  }>({})

  // 마네킹 업로드/삭제 관련 상태
  const [isUploading, setIsUploading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)

  // ClothesDetailModal 상태
  const [showClothesDetailModal, setShowClothesDetailModal] = useState(false)
  const [selectedClothesData, setSelectedClothesData] =
    useState<ClothesData | null>(null)

  // CodiDetailModal 상태
  const [showCodiDetailModal, setShowCodiDetailModal] = useState(false)
  const [selectedCodiData, setSelectedCodiData] = useState<{
    id: string
    upper?: {
      id: string
      brand: string
      name: string
      price: number
      productUrl: string
      tags?: string[]
      imageUrl: string
    }
    lower?: {
      id: string
      brand: string
      name: string
      price: number
      productUrl: string
      tags?: string[]
      imageUrl: string
    }
  } | null>(null)
  const [upperLiked, setUpperLiked] = useState(false)
  const [lowerLiked, setLowerLiked] = useState(false)

  // 마네킹 목록 및 현재 선택된 마네킹 (고정 4개)
  const [mannequins, setMannequins] = useState<Mannequin[]>([])
  const [selectedMannequinIndex, setSelectedMannequinIndex] = useState(0)

  // 마네킹 이미지 표시용 배열 (4개 고정)
  const getMannequinImages = () => {
    const images = []
    for (let i = 0; i < 4; i++) {
      if (
        mannequins[i] &&
        mannequins[i].mannequinImageUrl !== 'default_mannequin_image'
      ) {
        images.push(mannequins[i].mannequinImageUrl)
      } else {
        images.push(defaultMannequinImage)
      }
    }
    return images
  }

  // 마네킹 목록 가져오기 함수 (실제 API 스펙에 맞게 수정)
  const fetchMannequins = useCallback(async () => {
    if (!isLoggedIn) return

    try {
      const result = await getMannequins()

      if (result.success) {
        setMannequins(result.data)

        // 초기 원본 마네킹 이미지들 설정
        const initialImages = []
        for (let i = 0; i < 4; i++) {
          if (
            result.data[i] &&
            result.data[i].mannequinImageUrl !== 'default_mannequin_image'
          ) {
            initialImages.push(result.data[i].mannequinImageUrl)
          } else {
            initialImages.push(defaultMannequinImage)
          }
        }
        setOriginalMannequinImages(initialImages)

        // 첫 번째 마네킹을 기본 선택 및 이미지 설정
        if (result.data.length > 0) {
          setSelectedMannequinIndex(0)
          if (result.data[0].mannequinImageUrl !== 'default_mannequin_image') {
            setMannequinImage(result.data[0].mannequinImageUrl)
          }
        }
      }
    } catch (error) {
      console.error('마네킹 목록 조회 실패:', error)
    }
  }, [isLoggedIn])

  // 비로그인 시 메인페이지로 리다이렉트 + 토스트 표시
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/main', {
        replace: true,
        state: { showLoginToast: true },
      })
      return
    }

    // 로그인된 경우에만 데이터 가져오기
    fetchWishlist()
    fetchCoordination()
    fetchMannequins()
  }, [isLoggedIn, navigate, fetchWishlist, fetchCoordination, fetchMannequins])

  // 스토어의 activeCategory와 로컬 상태 동기화
  useEffect(() => {
    setActiveCategory(storeActiveCategory)
  }, [storeActiveCategory])

  const handleTabClick = (tab: TabType) => {
    setActiveTab(tab)

    // 탭 변경 시 선택 모드 종료
    if (isSelectionMode) {
      setIsSelectionMode(false)
      setSelectedItems({})
    }

    if (tab === 'wishlist') {
      // 찜목록 탭 클릭 시 API 호출하여 최신 데이터 가져오기
      fetchWishlist()
      // 에러가 있다면 클리어
      if (wishlistError) {
        clearWishlistError()
      }
    } else if (tab === 'mycodi') {
      // 내코디 탭 클릭 시 API 호출하여 최신 데이터 가져오기
      fetchCoordination()
      // 에러가 있다면 클리어
      if (coordinationError) {
        clearCoordinationError()
      }
    }

    setActiveCategory('전체') // 탭 변경 시 카테고리 초기화
    setCategory('전체') // 스토어 상태도 초기화
  }

  const handleCategoryClick = (category: CategoryType) => {
    setActiveCategory(category)
    setCategory(category) // 스토어 상태도 업데이트
  }

  const handleUploadClick = () => {
    setShowUploadModal(true)
  }

  const handleDeleteClick = async () => {
    if (!isLoggedIn || !member) {
      alert('로그인이 필요합니다.')
      return
    }

    if (isDeleting || isUploading) return

    // 현재 선택된 마네킹이 기본 이미지인지 확인
    const selectedMannequin = mannequins[selectedMannequinIndex]
    if (
      !selectedMannequin ||
      selectedMannequin.mannequinImageUrl === 'default_mannequin_image'
    ) {
      alert('삭제할 마네킹 이미지가 없습니다.')
      return
    }

    const confirmed = confirm('마네킹 이미지를 삭제하시겠습니까?')
    if (!confirmed) return

    try {
      setIsDeleting(true)

      // 삭제 API 호출
      await deleteMannequin(selectedMannequin.mannequinId)

      // 마네킹 목록 데이터를 'default_mannequin_image'로 업데이트
      const updatedMannequins = [...mannequins]
      updatedMannequins[selectedMannequinIndex] = {
        ...updatedMannequins[selectedMannequinIndex],
        mannequinImageUrl: 'default_mannequin_image',
      }
      setMannequins(updatedMannequins)

      // 즉시 디폴트 마네킹 이미지로 UI 업데이트
      setMannequinImage(defaultMannequinImage)

      alert('마네킹 이미지가 삭제되었습니다.')
    } catch (error) {
      console.error('마네킹 이미지 삭제 실패:', error)
      if (error instanceof AxiosError) {
        alert(
          `마네킹 이미지 삭제에 실패했습니다: ${error.response?.data?.message || error.message}`,
        )
      } else {
        alert('마네킹 이미지 삭제에 실패했습니다.')
      }
    } finally {
      setIsDeleting(false)
    }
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

  // 파일 유효성 검사 함수
  const validateFile = (file: File): { isValid: boolean; message?: string } => {
    // 파일 크기 검사 (10MB 제한)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return {
        isValid: false,
        message:
          '파일 크기가 10MB를 초과합니다. 더 작은 이미지를 사용해주세요.',
      }
    }

    // 파일 확장자 검사 (.gif 차단, 이미지 파일만 허용)
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      return {
        isValid: false,
        message:
          '지원하지 않는 파일 형식입니다. JPG, PNG, WEBP 파일만 업로드해주세요.',
      }
    }

    return { isValid: true }
  }

  const processUploadedFile = async (file: File) => {
    if (!file) {
      alert('파일이 선택되지 않았습니다.')
      return
    }

    // 파일 유효성 검사
    const validation = validateFile(file)
    if (!validation.isValid) {
      alert(validation.message)
      return
    }

    if (!isLoggedIn || !member) {
      alert('로그인이 필요합니다.')
      return
    }

    if (isUploading) return

    try {
      setIsUploading(true)

      // 현재 선택된 마네킹 ID 확인
      if (mannequins.length === 0) {
        alert('마네킹 목록을 불러오는 중입니다. 잠시 후 다시 시도해주세요.')
        return
      }

      const selectedMannequin = mannequins[selectedMannequinIndex]
      const mannequinId = selectedMannequin.mannequinId

      // API 호출로 마네킹 이미지 변경
      const result = await updateMannequin(mannequinId, file)

      if (result.success) {
        // 성공 시 업로드된 이미지 URL로 마네킹 이미지 업데이트
        setMannequinImage(result.data.mannequinImageUrl)
        // 새로 업로드된 이미지를 원본 이미지로도 설정
        setOriginalMannequinImage(result.data.mannequinImageUrl)

        // 마네킹 목록 데이터도 업데이트
        const updatedMannequins = [...mannequins]
        updatedMannequins[selectedMannequinIndex] = {
          ...updatedMannequins[selectedMannequinIndex],
          mannequinImageUrl: result.data.mannequinImageUrl,
        }
        setMannequins(updatedMannequins)

        alert('마네킹 이미지가 성공적으로 변경되었습니다!')
        setShowUploadModal(false)
      }
    } catch (error: unknown) {
      console.error('마네킹 이미지 변경 실패:', error)

      let errorMessage = '마네킹 이미지 변경에 실패했습니다.'

      // Axios 에러 처리
      if (error instanceof AxiosError) {
        const status = error.response?.status

        if (status === 413) {
          errorMessage =
            '파일 크기가 너무 큽니다. 10MB 이하의 이미지를 사용해주세요.'
        } else if (status === 405) {
          errorMessage =
            'API 메소드가 지원되지 않습니다.\n\n백엔드팀에 /my/mannequins 엔드포인트의 허용 메소드(PUT/POST/PATCH)를 확인해주세요.'
        } else if (status === 400) {
          // 400 Bad Request - 요청 형식 오류
          const backendMessage =
            error.response?.data?.message || '잘못된 요청입니다.'
          errorMessage = `요청 형식 오류: ${backendMessage}\n\n가능한 원인:\n• 파일 형식 문제\n• 파라미터명 불일치\n• 필수값 누락`
        } else if (status === 415) {
          errorMessage =
            '지원하지 않는 파일 형식입니다.\n\nPNG 또는 JPG 파일만 업로드해주세요.'
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message
        } else if (error.message === 'Network Error') {
          errorMessage =
            'CORS 또는 네트워크 오류가 발생했습니다.\n\n개발 중에는 백엔드 CORS 설정이 필요합니다.'
        }
      } else if (error && typeof error === 'object' && 'code' in error) {
        const errorCode = (error as { code: number }).code
        errorMessage = `에러 코드: ${errorCode}`
      }

      alert(errorMessage)
    } finally {
      setIsUploading(false)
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

  // 시착하기 함수
  const handleTryOn = async (itemId: string, itemType: string) => {
    if (isTryingOn) return

    try {
      setIsTryingOn(true)

      // 첫 번째 시착 시에만 원본 이미지 저장
      if (isFirstTryOn) {
        setOriginalMannequinImage(mannequinImage)

        // 시착 전 모든 마네킹 이미지들을 원본으로 저장 (썸네일용)
        const currentImages = []
        for (let i = 0; i < 4; i++) {
          if (
            mannequins[i] &&
            mannequins[i].mannequinImageUrl !== 'default_mannequin_image'
          ) {
            currentImages.push(mannequins[i].mannequinImageUrl)
          } else {
            currentImages.push(defaultMannequinImage)
          }
        }
        setOriginalMannequinImages(currentImages)
        setIsFirstTryOn(false)
      }

      // 현재 선택된 마네킹 정보 가져오기
      const selectedMannequin = mannequins[selectedMannequinIndex]
      if (!selectedMannequin) {
        alert('마네킹을 선택해주세요.')
        return
      }

      // 시착하기 요청 데이터 준비
      let tryOnData: TryOnRequest

      if (itemType === 'full') {
        // 전체 코디인 경우: coordinationId에서 실제 upperId, lowerId 찾기
        const coordinationId = parseInt(itemId.replace('-full', ''))
        const rawData = apiCoordinationItems.find(
          (item) =>
            item.coordinationId === coordinationId && item.isFullCoordination,
        )

        if (!rawData) {
          alert('코디 정보를 찾을 수 없습니다.')
          return
        }

        // rawCoordinationData에서 실제 ID 정보 가져오기
        const originalData = rawCoordinationData.find(
          (data) => data.coordinationId === coordinationId,
        )

        if (!originalData?.upperId || !originalData?.lowerId) {
          alert('전체 코디 정보가 불완전합니다.')
          return
        }

        tryOnData = {
          mannequinId: selectedMannequin.mannequinId,
          upperId: originalData.upperId,
          lowerId: originalData.lowerId,
        }
      } else {
        // 단일 아이템인 경우: 누적 시착 로직
        const actualItemId = itemId.includes('-')
          ? itemId.split('-')[0]
          : itemId

        // 현재 시착된 아이템들과 새로운 아이템 조합
        const newTryOnData: TryOnRequest = {
          mannequinId: selectedMannequin.mannequinId,
        }

        // 새로 선택한 아이템 추가
        if (itemType === 'top') {
          newTryOnData.upperId = actualItemId
          // 기존 하의가 있으면 유지
          if (currentTryOnItems.lowerId) {
            newTryOnData.lowerId = currentTryOnItems.lowerId
          }
        } else if (itemType === 'bottom') {
          newTryOnData.lowerId = actualItemId
          // 기존 상의가 있으면 유지
          if (currentTryOnItems.upperId) {
            newTryOnData.upperId = currentTryOnItems.upperId
          }
        }

        tryOnData = newTryOnData
      }

      // 시착하기 API 호출
      const response = await tryOnClothes(tryOnData)

      // 마네킹 이미지 즉시 업데이트 - data 객체에서 찾기
      const imageUrl =
        response.data?.UnionImageUrl ||
        response.data?.unionImageUrl ||
        response.data?.imageUrl ||
        response.data?.image_url ||
        response.UnionImageUrl ||
        response.unionImageUrl ||
        response.imageUrl ||
        response.image_url

      if (!imageUrl) {
        throw new Error(
          'AI 이미지 URL을 받지 못했습니다. 서버 응답을 확인해주세요.',
        )
      }

      // 현재 시착된 아이템 상태 업데이트
      if (itemType === 'full') {
        // 전체 코디인 경우
        const originalData = rawCoordinationData.find(
          (data) =>
            data.coordinationId === parseInt(itemId.replace('-full', '')),
        )
        if (originalData) {
          setCurrentTryOnItems({
            upperId: originalData.upperId || undefined,
            lowerId: originalData.lowerId || undefined,
          })
        }
      } else {
        // 단일 아이템인 경우 - tryOnData와 일치하게 상태 업데이트
        const actualItemId = itemId.includes('-')
          ? itemId.split('-')[0]
          : itemId

        // API 요청에서 사용한 것과 동일한 로직으로 상태 업데이트
        const newItemState: { upperId?: string; lowerId?: string } = {}

        if (itemType === 'top') {
          newItemState.upperId = actualItemId
          // 기존 하의가 있으면 유지
          if (currentTryOnItems.lowerId) {
            newItemState.lowerId = currentTryOnItems.lowerId
          }
        } else if (itemType === 'bottom') {
          newItemState.lowerId = actualItemId
          // 기존 상의가 있으면 유지
          if (currentTryOnItems.upperId) {
            newItemState.upperId = currentTryOnItems.upperId
          }
        }

        setCurrentTryOnItems(newItemState)
      }

      // 캐시 방지를 위한 타임스탬프 추가
      const cacheBustingUrl = `${imageUrl}?t=${Date.now()}`

      setMannequinImage(cacheBustingUrl)

      // 로컬 상태에서도 마네킹 이미지 업데이트
      const updatedMannequins = [...mannequins]
      updatedMannequins[selectedMannequinIndex] = {
        ...updatedMannequins[selectedMannequinIndex],
        mannequinImageUrl: cacheBustingUrl,
      }
      setMannequins(updatedMannequins)

      // 이미지 업데이트 확실히 반영
      setTimeout(() => {
        setMannequinImage(cacheBustingUrl)
      }, 50)

      // 상태 업데이트 확실히 보장
      setTimeout(() => {
        setMannequinImage(`${imageUrl}?t=${Date.now() + 1}`)
      }, 200)
    } catch (error) {
      console.error('시착하기 실패:', error)

      let errorMessage = '시착하기에 실패했습니다.'

      if (error instanceof AxiosError && error.response) {
        const status = error.response.status
        if (status === 400) {
          errorMessage = '잘못된 요청입니다. 상품 정보를 확인해주세요.'
        } else if (status === 401) {
          errorMessage = '로그인이 필요합니다.'
        } else if (status === 404) {
          errorMessage = '마네킹 또는 상품을 찾을 수 없습니다.'
        } else if (status === 500) {
          errorMessage =
            'AI 서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message
        }
      }

      alert(errorMessage)
    } finally {
      setIsTryingOn(false)
    }
  }

  // 코디 선택 모드 진입
  const handleSelectClick = () => {
    // 찜목록 탭이 아니면 찜목록으로 전환
    if (activeTab !== 'wishlist') {
      setActiveTab('wishlist')
    }
    setIsSelectionMode(true)
    setSelectedItems({}) // 선택 초기화
  }

  // 아이템 선택 처리 (상의/하의 각각 1개씩만 선택 가능)
  const handleItemSelect = (itemId: string, itemType: string) => {
    setSelectedItems((prev) => {
      if (itemType === 'top') {
        // 상의 선택: 이미 선택된 상의라면 해제, 아니면 선택
        return {
          ...prev,
          upperId: prev.upperId === itemId ? undefined : itemId,
        }
      } else if (itemType === 'bottom') {
        // 하의 선택: 이미 선택된 하의라면 해제, 아니면 선택
        return {
          ...prev,
          lowerId: prev.lowerId === itemId ? undefined : itemId,
        }
      }
      return prev
    })
  }

  // 코디 저장 처리
  const handleSaveClick = async () => {
    if (isSaving) return

    // 유효성 검사
    const validation = validateCoordinationData(selectedItems)
    if (!validation.isValid) {
      alert(validation.message)
      return
    }

    try {
      setIsSaving(true)

      // API 호출
      const result = await saveCoordination(selectedItems)

      if (result.success) {
        alert(result.message || '코디가 저장되었습니다!')

        // 저장 후 처리
        setIsSelectionMode(false) // 선택 모드 종료
        setSelectedItems({}) // 선택 초기화
        setActiveTab('mycodi') // 내코디 탭으로 전환

        // 내코디 목록 새로고침
        fetchCoordination()
      }
    } catch (error) {
      console.error('코디 저장 실패:', error)
      const errorMessage =
        error instanceof Error ? error.message : '코디 저장에 실패했습니다'
      alert(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  // 저장 가능 여부 확인
  const canSave =
    Boolean(selectedItems.upperId || selectedItems.lowerId) && !isSaving

  // 코디 선택 취소 처리
  const handleCancelClick = () => {
    setIsSelectionMode(false)
    setSelectedItems({})
  }

  // 마네킹 선택 핸들러들
  const handleLeftArrow = () => {
    const newIndex =
      selectedMannequinIndex === 0 ? 3 : selectedMannequinIndex - 1
    setSelectedMannequinIndex(newIndex)
    updateMannequinImage(newIndex)
  }

  const handleRightArrow = () => {
    const newIndex =
      selectedMannequinIndex === 3 ? 0 : selectedMannequinIndex + 1
    setSelectedMannequinIndex(newIndex)
    updateMannequinImage(newIndex)
  }

  const handleThumbnailClick = (index: number) => {
    setSelectedMannequinIndex(index)
    updateMannequinImage(index)
  }

  // 마네킹 전환 시 이미지 업데이트
  const updateMannequinImage = (index: number) => {
    const imageUrl =
      mannequins[index]?.mannequinImageUrl !== 'default_mannequin_image'
        ? mannequins[index].mannequinImageUrl
        : defaultMannequinImage

    setMannequinImage(imageUrl)
    setOriginalMannequinImage(imageUrl)

    // 시착 상태 초기화
    setCurrentTryOnItems({})
    setIsFirstTryOn(true)

    // 원본 이미지들 업데이트
    const currentImages = []
    for (let i = 0; i < 4; i++) {
      if (
        mannequins[i] &&
        mannequins[i].mannequinImageUrl !== 'default_mannequin_image'
      ) {
        currentImages.push(mannequins[i].mannequinImageUrl)
      } else {
        currentImages.push(defaultMannequinImage)
      }
    }
    setOriginalMannequinImages(currentImages)
  }

  // 마네킹 이미지 초기화
  const handleResetMannequin = () => {
    setMannequinImage(originalMannequinImage)

    // 썸네일 이미지 원본 복원
    const updatedMannequins = [...mannequins]
    for (let i = 0; i < 4; i++) {
      if (updatedMannequins[i]) {
        const originalImageUrl = originalMannequinImages[i]
        updatedMannequins[i].mannequinImageUrl =
          originalImageUrl === defaultMannequinImage
            ? 'default_mannequin_image'
            : originalImageUrl
      }
    }
    setMannequins(updatedMannequins)

    // 시착 상태 초기화
    setCurrentTryOnItems({})
    setIsFirstTryOn(true)
  }

  // 상세페이지 모달 열기
  const handleDetailClick = async (itemData: ClothesData) => {
    if (activeTab === 'wishlist') {
      // 찜목록 탭: ClothesDetailModal 사용
      setSelectedClothesData(itemData)
      setShowClothesDetailModal(true)
    } else if (activeTab === 'mycodi') {
      // 내 코디 탭: 단일 상품인지 전체 코디인지 구분하여 처리
      const coordinationId = parseInt(itemData.productId)

      // rawCoordinationData에서 해당 코디 정보 찾기
      const coordinationItem = rawCoordinationData.find(
        (item) => item.coordinationId === coordinationId,
      )

      if (!coordinationItem) {
        alert('코디 정보를 찾을 수 없습니다.')
        return
      }

      // 단일 상품인지 전체 코디인지 구분
      const isSingleItem =
        !coordinationItem.upperId || !coordinationItem.lowerId
      const isFullCoordination =
        coordinationItem.upperId && coordinationItem.lowerId

      if (isSingleItem) {
        // 단일 상품인 경우: ClothesDetailModal 사용
        const singleProductId =
          coordinationItem.upperId || coordinationItem.lowerId

        if (!singleProductId) {
          alert('상품 정보를 찾을 수 없습니다.')
          return
        }

        try {
          // 단일 상품 정보 가져오기
          const response = await getProductDetail(singleProductId)
          if (response.success && response.data) {
            const singleProductData: ClothesData = {
              productId: response.data.productId,
              productBrand: response.data.productBrand,
              productName: response.data.productName,
              productPrice: response.data.productPrice,
              productUrl: response.data.productUrl,
              styleList: response.data.styleList,
              productImageUrl: response.data.productImageUrl,
              liked: response.data.isLiked,
            }
            setSelectedClothesData(singleProductData)
            setShowClothesDetailModal(true)
          } else {
            alert('상품 정보를 불러오는데 실패했습니다.')
          }
        } catch (error) {
          console.error('단일 상품 정보 조회 실패:', error)
          alert('상품 정보를 불러오는데 실패했습니다.')
        }
      } else if (isFullCoordination) {
        // 전체 코디인 경우: CodiDetailModal 사용 (찜하기 정보 API 연동)

        // 개별 상품 정보 가져오기 함수
        const fetchProductInfo = async (productId: string) => {
          try {
            const response = await getProductDetail(productId)
            if (response.success && response.data) {
              return {
                brand: response.data.productBrand,
                name: response.data.productName,
                price: response.data.productPrice,
                productUrl: response.data.productUrl,
                tags: response.data.styleList,
              }
            }
          } catch (error) {
            console.error(`상품 ${productId} 정보 가져오기 실패:`, error)
          }
          return null
        }

        // 찜 목록 조회하여 찜하기 상태 확인
        const fetchLikedStatus = async () => {
          try {
            const likedProducts = await getLikedProducts()
            const upperLiked = coordinationItem.upperId
              ? likedProducts.some(
                  (item) => item.productId === coordinationItem.upperId,
                )
              : false
            const lowerLiked = coordinationItem.lowerId
              ? likedProducts.some(
                  (item) => item.productId === coordinationItem.lowerId,
                )
              : false
            return { upperLiked, lowerLiked }
          } catch (error) {
            console.error('찜 목록 조회 실패:', error)
            return { upperLiked: false, lowerLiked: false }
          }
        }

        try {
          // 상품 정보와 찜 상태를 동시에 가져오기
          const [upperInfo, lowerInfo, likedStatus] = await Promise.all([
            coordinationItem.upperId
              ? fetchProductInfo(coordinationItem.upperId)
              : Promise.resolve(null),
            coordinationItem.lowerId
              ? fetchProductInfo(coordinationItem.lowerId)
              : Promise.resolve(null),
            fetchLikedStatus(),
          ])

          // 코디 데이터를 CodiDetailModal 형식으로 변환
          const codiData = {
            id: coordinationId.toString(),
            upper: coordinationItem.upperId
              ? {
                  id: coordinationItem.upperId,
                  brand: upperInfo?.brand || '브랜드 정보 없음',
                  name:
                    upperInfo?.name || `상의 (ID: ${coordinationItem.upperId})`,
                  price: upperInfo?.price || 0,
                  productUrl: upperInfo?.productUrl || '',
                  tags: upperInfo?.tags || [],
                  imageUrl: coordinationItem.upperImageUrl || '',
                }
              : undefined,
            lower: coordinationItem.lowerId
              ? {
                  id: coordinationItem.lowerId,
                  brand: lowerInfo?.brand || '브랜드 정보 없음',
                  name:
                    lowerInfo?.name || `하의 (ID: ${coordinationItem.lowerId})`,
                  price: lowerInfo?.price || 0,
                  productUrl: lowerInfo?.productUrl || '',
                  tags: lowerInfo?.tags || [],
                  imageUrl: coordinationItem.lowerImageUrl || '',
                }
              : undefined,
          }

          setSelectedCodiData(codiData)
          setUpperLiked(likedStatus.upperLiked)
          setLowerLiked(likedStatus.lowerLiked)
          setShowCodiDetailModal(true)
        } catch (error) {
          console.error('전체 코디 정보 조회 실패:', error)
          alert('코디 정보를 불러오는데 실패했습니다.')
        }
      }
    }
  }

  // 상세페이지 모달 닫기
  const handleDetailModalClose = () => {
    setShowClothesDetailModal(false)
    setSelectedClothesData(null)
  }

  // 코디 상세페이지 모달 닫기
  const handleCodiDetailModalClose = () => {
    setShowCodiDetailModal(false)
    setSelectedCodiData(null)
  }

  // 코디 상의 찜하기/해제
  const handleToggleUpperLike = async () => {
    if (!selectedCodiData?.upper) return

    try {
      // 실제 API 호출로 찜하기 토글
      const response = await toggleProductLike(selectedCodiData.upper.id)

      if (response.success) {
        // 성공적으로 토글된 경우 상태 업데이트
        setUpperLiked(!upperLiked)

        // 찜목록도 새로고침하여 데이터 동기화
        if (activeTab === 'wishlist') {
          fetchWishlist()
        }
      } else {
        console.error('상의 찜하기 토글 실패:', response.message)
      }
    } catch (error) {
      console.error('상의 찜하기 토글 실패:', error)
    }
  }

  // 코디 하의 찜하기/해제
  const handleToggleLowerLike = async () => {
    if (!selectedCodiData?.lower) return

    try {
      // 실제 API 호출로 찜하기 토글
      const response = await toggleProductLike(selectedCodiData.lower.id)

      if (response.success) {
        // 성공적으로 토글된 경우 상태 업데이트
        setLowerLiked(!lowerLiked)

        // 찜목록도 새로고침하여 데이터 동기화
        if (activeTab === 'wishlist') {
          fetchWishlist()
        }
      } else {
        console.error('하의 찜하기 토글 실패:', response.message)
      }
    } catch (error) {
      console.error('하의 찜하기 토글 실패:', error)
    }
  }

  // 코디 시착하기
  const handleCodiTryOn = () => {
    if (!selectedCodiData) return

    // 모달 닫기
    setShowCodiDetailModal(false)
    setSelectedCodiData(null)

    // 전체 코디 시착하기
    if (selectedCodiData.upper && selectedCodiData.lower) {
      // 전체 코디인 경우
      handleTryOn(`${selectedCodiData.id}-full`, 'full')
    } else if (selectedCodiData.upper) {
      // 상의만 있는 경우
      handleTryOn(selectedCodiData.upper.id, 'top')
    } else if (selectedCodiData.lower) {
      // 하의만 있는 경우
      handleTryOn(selectedCodiData.lower.id, 'bottom')
    }
  }

  // 마네킹 이미지 다운로드
  const handleDownloadClick = async () => {
    if (isDownloading) return

    try {
      // 현재 표시되고 있는 마네킹 이미지 URL 가져오기
      let imageUrl = mannequinImage

      if (!imageUrl || isDefaultMannequinImage(imageUrl)) {
        alert('다운로드할 마네킹 이미지가 없습니다.')
        return
      }

      setIsDownloading(true)

      // 캐시 버스팅 파라미터 제거하여 깨끗한 URL 만들기
      if (imageUrl.includes('?t=')) {
        imageUrl = imageUrl.split('?t=')[0]
      }

      const fileName = `mannequin-image-${Date.now()}.png`

      try {
        const isDevelopment = import.meta.env.DEV
        let response: Response

        if (isDevelopment) {
          // 개발환경: Vite 프록시 사용
          const proxyUrl = imageUrl.replace(
            'https://myssafy.s3.us-east-1.amazonaws.com',
            '/api/s3',
          )

          response = await fetch(proxyUrl, {
            method: 'GET',
            headers: {
              Accept: 'image/*',
            },
            mode: 'cors',
          })
        } else {
          // 배포환경: 직접 S3 URL 사용 (CORS 정책에 의존)

          response = await fetch(imageUrl, {
            method: 'GET',
            headers: {
              Accept: 'image/*',
            },
            mode: 'cors',
          })
        }

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const blob = await response.blob()

        // Blob을 사용하여 다운로드
        const blobUrl = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = blobUrl
        link.download = fileName
        link.style.display = 'none'

        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        // 메모리 정리
        window.URL.revokeObjectURL(blobUrl)
      } catch (fetchError) {
        console.warn(
          'Fetch 다운로드 실패, 직접 링크 방식으로 시도:',
          fetchError,
        )

        // 두 번째 시도: 직접 링크 다운로드 (CORS 문제 시 fallback)
        const link = document.createElement('a')
        link.href = imageUrl
        link.download = fileName
        link.style.display = 'none'
        link.setAttribute('target', '_blank')
        link.setAttribute('rel', 'noopener noreferrer')

        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } catch (error) {
      console.error('이미지 다운로드 실패:', error)

      // 사용자 친화적인 에러 메시지
      let errorMessage = '이미지 다운로드에 실패했습니다.'

      if (
        error instanceof TypeError &&
        error.message.includes('Failed to fetch')
      ) {
        errorMessage =
          '네트워크 오류로 이미지 다운로드에 실패했습니다. 인터넷 연결을 확인해 주세요.'
      } else if (error instanceof Error && error.message.includes('CORS')) {
        errorMessage =
          '이미지 서버 설정으로 인해 다운로드에 실패했습니다. 우클릭하여 "이미지를 다른 이름으로 저장"을 시도해 보세요.'
      }

      alert(errorMessage)
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <MyPageContainer>
      <MainContent>
        <ModelSection>
          <ModelViewerContainer>
            <ModelViewer
              mannequinImage={mannequinImage}
              currentAvatarIndex={selectedMannequinIndex}
              avatarImages={getMannequinImages()}
              onLeftArrow={handleLeftArrow}
              onRightArrow={handleRightArrow}
              onThumbnailClick={handleThumbnailClick}
            />
            <ActionButtons
              onUploadClick={handleUploadClick}
              onDeleteClick={handleDeleteClick}
              onDownloadClick={handleDownloadClick}
              isUploading={isUploading}
              isDeleting={isDeleting}
              isDownloading={isDownloading}
              isDefaultMannequin={isDefaultMannequinImage(mannequinImage)}
            />
            <ResetButton
              onClick={handleResetMannequin}
              title="마네킹 이미지 초기화"
            >
              <RefreshCw size={20} />
            </ResetButton>
          </ModelViewerContainer>
        </ModelSection>

        <SidePanel>
          <TabsContainer>
            <TabButtons activeTab={activeTab} onTabClick={handleTabClick} />

            <CategoryTabs
              activeCategory={activeCategory}
              onCategoryClick={handleCategoryClick}
              isSelectionMode={isSelectionMode}
              onSelectClick={handleSelectClick}
              onSaveClick={handleSaveClick}
              onCancelClick={handleCancelClick}
              canSave={canSave}
            />
          </TabsContainer>

          <GridContainer>
            <HybridScrollGrid
              items={
                activeTab === 'wishlist'
                  ? apiWishlistItems
                  : apiCoordinationItems
              }
              activeTab={activeTab}
              activeCategory={activeCategory}
              isLoading={
                activeTab === 'wishlist' ? wishlistLoading : coordinationLoading
              }
              error={
                activeTab === 'wishlist' ? wishlistError : coordinationError
              }
              onRetry={
                activeTab === 'wishlist' ? fetchWishlist : fetchCoordination
              }
              isSelectionMode={isSelectionMode}
              selectedItems={selectedItems}
              onItemSelect={handleItemSelect}
              onTryOn={handleTryOn}
              isTryingOn={isTryingOn}
              onDetailClick={handleDetailClick}
              rawWishlistData={rawWishlistData}
              rawCoordinationData={rawCoordinationData}
            />
          </GridContainer>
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

      {selectedClothesData && (
        <ClothesDetailModal
          open={showClothesDetailModal}
          onClose={handleDetailModalClose}
          data={selectedClothesData}
        />
      )}

      {selectedCodiData && (
        <CodiDetailModal
          open={showCodiDetailModal}
          onClose={handleCodiDetailModalClose}
          data={selectedCodiData}
          upperLiked={upperLiked}
          lowerLiked={lowerLiked}
          onToggleUpperLike={handleToggleUpperLike}
          onToggleLowerLike={handleToggleLowerLike}
          onTryOn={handleCodiTryOn}
        />
      )}

      <TryOnLoadingModal isVisible={isTryingOn} />
    </MyPageContainer>
  )
}

const MyPageContainer = styled.div`
  width: 100%;
  min-height: 100vh;
  margin: 0;
  padding: 24px;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 30%, #cbd5e1 100%);
  border: none;
  border-radius: 0;
  overflow: hidden;
  position: relative;

  /* 미묘한 색상 힌트 추가 */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background:
      radial-gradient(
        circle at 20% 80%,
        rgba(99, 102, 241, 0.03) 0%,
        transparent 60%
      ),
      radial-gradient(
        circle at 80% 20%,
        rgba(139, 92, 246, 0.02) 0%,
        transparent 60%
      );
    pointer-events: none;
    z-index: 0;
  }

  /* 모든 직접 자식들이 배경 위에 표시되도록 */
  > * {
    position: relative;
    z-index: 1;
  }
`

const MainContent = styled.div`
  display: flex;
  width: 100%;
  gap: 24px;

  @media (max-width: 1024px) {
    flex-direction: column;
  }
`

const ModelSection = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: relative;
  min-width: 0;

  @media (max-width: 1024px) {
    width: 100%;
    align-items: center;
  }
`

const ModelViewerContainer = styled.div`
  position: relative;
  width: 100%;
`

const ResetButton = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.9);
  color: #666;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
  z-index: 12;

  &:hover {
    background-color: rgba(255, 255, 255, 1);
    color: #333;
    transform: rotate(180deg);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  &:active {
    transform: rotate(180deg) scale(0.95);
  }

  @media (max-width: 768px) {
    width: 36px;
    height: 36px;
    top: 12px;
    right: 12px;

    svg {
      width: 16px;
      height: 16px;
    }
  }
`

const SidePanel = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  border-radius: 20px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.4);
  position: relative;
  min-width: 0;
  padding: 24px;
  margin-left: 24px;

  @media (max-width: 1024px) {
    width: 100%;
    margin-left: 0;
    margin-top: 24px;
    padding: 20px;
  }

  @media (max-width: 768px) {
    border-radius: 16px;
    padding: 16px;
  }
`

const TabsContainer = styled.div`
  flex-shrink: 0; /* 탭 영역이 줄어들지 않도록 고정 */
  z-index: 10; /* 상품 영역보다 위에 표시 */
  background-color: transparent;
  padding-bottom: 8px; /* FHD 호환성을 위해 기본 간격 대폭 축소 */

  /* 큰 화면 (height ≥ 1200px) - 4K, 큰 모니터 */
  @media (min-height: 1200px) {
    padding-bottom: 16px; /* 여유있는 간격 */
  }

  /* 중간 화면 (height: 900px-1199px) - QHD, 큰 노트북 */
  @media (min-height: 900px) and (max-height: 1199px) {
    padding-bottom: 12px; /* 적당한 간격 */
  }

  /* 표준 화면 (height: 768px-899px) - FHD, 표준 노트북 */
  @media (min-height: 768px) and (max-height: 899px) {
    padding-bottom: 6px; /* FHD에서 최소한의 간격으로 상품 공간 최대화 */
  }

  /* 작은 화면 (height < 768px) - HD, 작은 노트북, 태블릿 */
  @media (max-height: 767px) {
    padding-bottom: 4px; /* 매우 컴팩트한 간격 */
  }

  /* 모바일 너비별 추가 최적화 */
  @media (max-width: 768px) {
    padding-bottom: 8px; /* 태블릿에서 적절한 간격 */
  }

  @media (max-width: 480px) {
    padding-bottom: 6px; /* 모바일에서 컴팩트한 간격 */
  }
`

const GridContainer = styled.div`
  flex: 1; /* 남은 공간을 모두 차지 */
  position: relative;
  overflow: visible; /* PageInfo 표시를 위해 visible로 변경 */
  min-height: 0; /* flexbox에서 필요한 설정 */
  padding: 0; /* 패딩 제거 */
  padding-bottom: 100px; /* PageInfo를 위한 하단 공간 확보 */
  background-color: transparent; /* 배경색 제거 */
  margin-top: 8px; /* 기본 상단 간격 */

  /* 데스크탑 (1200px 이상) - 여유있는 간격 */
  @media (min-width: 1201px) {
    margin-top: 12px;
  }

  /* 노트북 화면 (769px ~ 1200px) - 컴팩트한 간격 */
  @media (min-width: 769px) and (max-width: 1200px) {
    margin-top: 6px; /* 노트북에서 더 작은 간격 */
  }

  /* 태블릿 (769px 이하) */
  @media (max-width: 768px) {
    padding: 0;
    padding-bottom: 90px; /* 모바일에서 약간 줄임 */
    margin-top: 8px; /* 태블릿에서 표준 간격 */
  }

  /* 모바일 (480px 이하) */
  @media (max-width: 480px) {
    margin-top: 6px; /* 모바일에서 작은 간격 */
  }
`

export default MyPage
