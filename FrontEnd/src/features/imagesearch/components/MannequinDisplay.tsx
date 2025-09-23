/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState } from 'react'
import { useToastStore } from '@/common/stores/toastStore'

type UploadEvent = {
  target: {
    files?: File[] | FileList | null
    value?: string
  }
}

type MannequinDisplayProps = {
  uploadedImage?: string | null
  onImageUpload?: (event: UploadEvent) => void
}

export default function MannequinDisplay({
  uploadedImage,
  onImageUpload,
}: MannequinDisplayProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const { showToast } = useToastStore()

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy'
    }
    console.log('[DragOver] 영역 진입')
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    console.log('[DragLeave] 영역 이탈')
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    console.log('[Drop] 드롭 이벤트 수신')
    setIsDragOver(false)

    const files = e.dataTransfer.files
    const items = e.dataTransfer.items
    let fileToProcess: File | null = null

    console.log(
      '[Drop] files.length:',
      files?.length,
      ' items.length:',
      items?.length,
    )

    // 파일이 직접 드롭된 경우만 허용
    if (files.length > 0) {
      console.log('[Drop] files 통해 파일 획득')
      fileToProcess = files[0]
    } else if (items.length > 0) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i]
        console.log('[Drop] item', i, 'kind:', item.kind, 'type:', item.type)
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          console.log('[Drop] items 통해 이미지 파일 획득')
          fileToProcess = item.getAsFile()
          break
        }
        if (item.kind === 'string' && item.type === 'text/uri-list') {
          item.getAsString((url) => {
            console.log('[Drop] URL 드롭 감지, URL 전달:', url)
            const event: UploadEvent = { target: { value: url } }
            onImageUpload?.(event)
          })
          return
        }
      }
    }

    const isImageFile = (file: File) => {
      if (!file) return false
      if (file.type && file.type.startsWith('image/')) return true
      // 일부 환경에서 type이 비어 있는 경우 확장자로 판단
      const name = file.name?.toLowerCase() || ''
      return /(\.jpg|\.jpeg|\.png|\.webp|\.gif|\.bmp)$/i.test(name)
    }

    if (fileToProcess && isImageFile(fileToProcess)) {
      console.log(
        '[Drop] 업로드 트리거 호출, file:',
        fileToProcess?.name,
        fileToProcess?.type,
        fileToProcess?.size,
      )
      const event: UploadEvent = {
        target: { files: [fileToProcess] },
      }
      onImageUpload?.(event)
    } else if (!fileToProcess) {
      showToast('이미지 파일만 업로드할 수 있습니다')
      console.warn('[Drop] 처리할 파일 없음')
    }
  }

  return (
    <div
      css={containerStyle}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div css={mannequinContainerStyle}>
        {uploadedImage ? (
          <img
            src={uploadedImage}
            alt="Uploaded Image"
            css={uploadedImageStyle}
          />
        ) : (
          <div
            css={[uploadPlaceholderStyle, isDragOver && dragOverStyle]}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const event: UploadEvent = { target: { files: e.target.files } }
                onImageUpload?.(event)
              }}
              css={fileInputStyle}
              id="mannequin-upload"
            />
            <label htmlFor="mannequin-upload" css={uploadLabelStyle}>
              <div css={uploadTextStyle}>
                <span css={uploadIconStyle}>📷</span>
                <p>
                  {isDragOver
                    ? '이미지를 놓으세요'
                    : '이미지 파일을 업로드하세요'}
                </p>
                <p css={uploadHintStyle}>
                  웹 이미지 URL 드롭 불가 • 파일만 지원
                </p>
              </div>
            </label>
          </div>
        )}
      </div>
    </div>
  )
}

const containerStyle = css`
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
`

const mannequinContainerStyle = css`
  position: relative;
  width: 100%;
  height: 100%;
  max-width: 200px;
  max-height: 250px;
  display: flex;
  justify-content: center;
  align-items: center;
`

const uploadedImageStyle = css`
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: 2px solid #e9ecef;
  background: #fff;
`

const uploadPlaceholderStyle = css`
  width: 100%;
  height: 100%;
  border: 2px dashed #ddd;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  transition: all 0.2s ease-in-out;

  &:hover {
    border-color: #333;
    background: #f5f5f5;
  }
`

const uploadTextStyle = css`
  text-align: center;
  color: #6c757d;

  p {
    margin: 8px 0 0 0;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: -0.3px;
  }
`

const uploadHintStyle = css`
  margin: 4px 0 0 0 !important;
  font-size: 12px !important;
  color: #999 !important;
  font-weight: 400 !important;
`

const uploadIconStyle = css`
  font-size: 32px;
  display: block;
  opacity: 0.7;
`

const fileInputStyle = css`
  display: none;
`

const uploadLabelStyle = css`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
`

const dragOverStyle = css`
  border-color: #007bff !important;
  background: #e3f2fd !important;
  transform: scale(1.02);
  box-shadow: 0 0 20px rgba(0, 123, 255, 0.3);
`
