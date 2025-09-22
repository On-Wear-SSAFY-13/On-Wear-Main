/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState } from 'react'
import {
  postImageSearch,
  postImageSearchByUrl,
} from '@/features/imagesearch/apis/imageSearchApi'
import { useToastStore } from '@/common/stores/toastStore'
import type { Product } from '@/common/components/ProductCard'
import MannequinDisplay from '@/features/imagesearch/components/MannequinDisplay'
import ProductSections from '@/features/imagesearch/components/ProductSections'
import ClothesDetailModal from '@/common/clothes_detail/pages/ClothesDetailModal'
import type { ClothesData } from '@/common/clothes_detail/types/clothes'

export default function ImageSearchPage() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<ClothesData | null>(
    null,
  )
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [tops, setTops] = useState<Product[]>([])
  const [bottoms, setBottoms] = useState<Product[]>([])
  const { showToast } = useToastStore()

  type UploadEvent = {
    target: {
      files?: File[] | FileList | null
      value?: string
    }
  }

  const handleImageUpload = async (event: UploadEvent) => {
    console.log(
      '[Upload] 이벤트 수신, has files:',
      !!event?.target?.files,
      ' value:',
      event?.target?.value,
    )
    // URL 드롭 처리 (백엔드 CORS 허용됨)
    if (event.target?.value && !event.target?.files) {
      try {
        const url = String(event.target.value)
        console.log('[Upload] URL 드롭 수신:', url)
        // 프리뷰 우선 적용
        setUploadedImage(url)

        // 개발환경: Vite 프록시(/api/s3)로 S3 CORS 우회 후 blob→File 업로드 시도
        let proxiedUrl = url
        if (import.meta.env.DEV) {
          const s3Prefix = 'https://myssafy.s3.us-east-1.amazonaws.com/'
          if (url.startsWith(s3Prefix)) {
            proxiedUrl = '/api/s3/' + url.substring(s3Prefix.length)
          }
        }

        setIsSearching(true)
        console.log('[API] URL→File 업로드 시도 (proxiedUrl):', proxiedUrl)
        try {
          const resp = await fetch(proxiedUrl)
          const blob = await resp.blob()
          const ext = (blob.type.split('/')[1] || 'jpg').toLowerCase()
          const fileFromUrl = new File([blob], `dropped.${ext}`, {
            type: blob.type,
          })
          const res = await postImageSearch({ file: fileFromUrl })
          console.log(
            '[API] URL→File 응답 수신, upper:',
            res.upper?.length,
            ' lower:',
            res.lower?.length,
          )
          const mappedTops: Product[] = res.upper.map((item) => ({
            productId: item.id,
            productName: item.name,
            productBrand: item.brand,
            productPrice: item.price,
            productImageUrl: item.thumbnail,
            productUrl: '',
            styleList: null,
            liked: false,
          }))
          const mappedBottoms: Product[] = res.lower.map((item) => ({
            productId: item.id,
            productName: item.name,
            productBrand: item.brand,
            productPrice: item.price,
            productImageUrl: item.thumbnail,
            productUrl: '',
            styleList: null,
            liked: false,
          }))
          setTops(mappedTops)
          setBottoms(mappedBottoms)
          return
        } catch (proxyErr) {
          console.warn('[API] URL→File 변환 실패, 서버 URL 처리 시도', proxyErr)
        }

        // 백엔드가 imageUrl 바디를 지원할 경우에만 다음 라인 유지
        const res = await postImageSearchByUrl(url)
        console.log(
          '[API] 응답 수신, upper:',
          res.upper?.length,
          ' lower:',
          res.lower?.length,
        )
        const mappedTops: Product[] = res.upper.map((item) => ({
          productId: item.id,
          productName: item.name,
          productBrand: item.brand,
          productPrice: item.price,
          productImageUrl: item.thumbnail,
          productUrl: '',
          styleList: null,
          liked: false,
        }))
        const mappedBottoms: Product[] = res.lower.map((item) => ({
          productId: item.id,
          productName: item.name,
          productBrand: item.brand,
          productPrice: item.price,
          productImageUrl: item.thumbnail,
          productUrl: '',
          styleList: null,
          liked: false,
        }))
        setTops(mappedTops)
        setBottoms(mappedBottoms)
      } catch (err) {
        console.error('[Upload] URL 처리 실패', err)
        showToast(
          'URL 이미지는 파일 변환/서버 처리 실패. 파일로 업로드해 주세요',
        )
      } finally {
        setIsSearching(false)
      }
      return
    }

    // 파일 업로드 처리
    const file = event.target.files?.[0]
    if (file) {
      console.log('[Upload] 파일 선택됨:', file.name, file.type, file.size)
      setIsSearching(true)
      try {
        // 즉시 프리뷰
        const previewReader = new FileReader()
        previewReader.onload = (e) => {
          console.log('[Preview] onload 완료, 프리뷰 적용')
          setUploadedImage(e.target?.result as string)
        }
        previewReader.readAsDataURL(file)

        console.log('[API] 이미지 검색 요청 시작')
        const res = await postImageSearch({ file })
        console.log(
          '[API] 응답 수신, upper:',
          res.upper?.length,
          ' lower:',
          res.lower?.length,
        )
        const mappedTops: Product[] = res.upper.map((item) => ({
          productId: item.id,
          productName: item.name,
          productBrand: item.brand,
          productPrice: item.price,
          productImageUrl: item.thumbnail,
          productUrl: '',
          styleList: null,
          liked: false,
        }))
        const mappedBottoms: Product[] = res.lower.map((item) => ({
          productId: item.id,
          productName: item.name,
          productBrand: item.brand,
          productPrice: item.price,
          productImageUrl: item.thumbnail,
          productUrl: '',
          styleList: null,
          liked: false,
        }))
        setTops(mappedTops)
        setBottoms(mappedBottoms)
      } catch (e) {
        console.error('[API] 오류', e)
      } finally {
        console.log('[API] 처리 종료')
        setIsSearching(false)
      }
    }
  }

  const handleProductClick = async (productId: string) => {
    try {
      // 임시로 더미 데이터 사용 (API 연동 전까지)
      const dummyData: ClothesData = {
        productId: productId,
        productBrand: 'BRAND',
        productName: 'Sample Product',
        productPrice: 89000,
        productUrl: 'https://example.com',
        styleList: ['casual', 'modern'],
        productImageUrl: '/src/common/assets/coditop.webp',
        liked: false,
      }
      setSelectedProduct(dummyData)
      setIsModalOpen(true)

      // 실제 API 호출 (나중에 활성화)
      // const response = await getProductDetail(productId)
      // if (response.success && response.data) {
      //   const clothesData: ClothesData = {
      //     productId: response.data.productId,
      //     productBrand: response.data.productBrand,
      //     productName: response.data.productName,
      //     productPrice: response.data.productPrice,
      //     productUrl: response.data.productUrl,
      //     styleList: response.data.styleList,
      //     productImageUrl: response.data.productImageUrl,
      //     liked: response.data.isLiked,
      //   }
      //   setSelectedProduct(clothesData)
      //   setIsModalOpen(true)
      // }
    } catch (err) {
      console.error('Error fetching product detail:', err)
    }
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedProduct(null)
  }

  const handleModalLikeChange = (productId: string, isLiked: boolean) => {
    // 모달에서 찜 상태 변경 시 처리 (필요시 상태 업데이트)
    console.log(`Product ${productId} liked: ${isLiked}`)
  }

  return (
    <div css={containerStyle}>
      <div css={headerStyle}>
        <div css={headerContentStyle}>
          <h1 css={titleStyle}>이미지로 찾는 스타일</h1>
          {isSearching && (
            <div css={loadingStyle}>
              <span>검색 중...</span>
            </div>
          )}
        </div>
      </div>

      <div css={contentStyle}>
        <div css={leftPanelStyle}>
          <div css={leftPanelContentStyle}>
            <MannequinDisplay
              uploadedImage={uploadedImage}
              onImageUpload={handleImageUpload}
            />
          </div>
        </div>

        <div css={rightPanelStyle}>
          <div css={rightPanelContentStyle}>
            <ProductSections
              uppers={tops}
              lowers={bottoms}
              onProductClick={handleProductClick}
              onToggleLike={(id, section) => {
                if (section === 'tops') {
                  setTops((prev) =>
                    prev.map((p) =>
                      p.productId === id ? { ...p, liked: !p.liked } : p,
                    ),
                  )
                } else {
                  setBottoms((prev) =>
                    prev.map((p) =>
                      p.productId === id ? { ...p, liked: !p.liked } : p,
                    ),
                  )
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* 상품 상세 모달 */}
      {selectedProduct && (
        <ClothesDetailModal
          open={isModalOpen}
          onClose={handleCloseModal}
          data={selectedProduct}
          onLikeChange={handleModalLikeChange}
        />
      )}
    </div>
  )
}

const containerStyle = css`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0;
`

const headerStyle = css`
  padding: 24px 0;
  margin-bottom: 32px;
`

const headerContentStyle = css`
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  gap: 16px;
`

const titleStyle = css`
  font-size: 30px;
  font-weight: 800;
  color: #333;
  margin: 0;
  text-align: center;
`

const contentStyle = css`
  display: flex;
  gap: 24px;
  height: calc(100vh - 200px);
  max-height: 800px;
`

const leftPanelStyle = css`
  flex: 0 0 300px;
  display: flex;
  justify-content: center;
  align-items: center;
`

const leftPanelContentStyle = css`
  width: 100%;
  height: 100%;
  background: white;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
`

const rightPanelStyle = css`
  flex: 1;
  height: 100%;
  min-width: 0;
`

const rightPanelContentStyle = css`
  height: 100%;
  background: white;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
`

const loadingStyle = css`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 14px;

  &::before {
    content: '';
    width: 16px;
    height: 16px;
    border: 2px solid #ddd;
    border-top: 2px solid #333;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
`
