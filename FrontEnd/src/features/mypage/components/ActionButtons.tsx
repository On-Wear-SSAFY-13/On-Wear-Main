import styled from '@emotion/styled'
import { Download, UserPlus, UserX } from 'lucide-react'
import TutorialTooltip from './TutorialTooltip'

interface ActionButtonsProps {
  onUploadClick: () => void
  onDeleteClick: () => void
  onDownloadClick: () => void
  isUploading?: boolean
  isDeleting?: boolean
  isDownloading?: boolean
  isDefaultMannequin?: boolean // 디폴트 마네킹인지 여부
}

const ActionButtons = ({
  onUploadClick,
  onDeleteClick,
  onDownloadClick,
  isUploading = false,
  isDeleting = false,
  isDownloading = false,
  isDefaultMannequin = false,
}: ActionButtonsProps) => {
  return (
    <ActionButtonsContainer>
      <TutorialTooltip
        content="나만의 마네킹 이미지를 업로드하여 가상 피팅을 체험해보세요"
        position="right"
        disabled={isUploading || isDeleting}
      >
        <HorizontalFillDownloadButton
          onClick={onUploadClick}
          disabled={isUploading || isDeleting}
          colorIndex={1}
          title={isUploading ? '변경 중...' : '마네킹 이미지 등록'}
        >
          <UserPlus
            style={{
              width: '16px',
              height: '16px',
              color: 'currentColor',
              strokeWidth: 1.5,
              opacity: isUploading ? 0.6 : 1,
            }}
          />
        </HorizontalFillDownloadButton>
      </TutorialTooltip>

      <TutorialTooltip
        content="현재 등록된 마네킹 이미지를 삭제하고 기본 이미지로 되돌립니다"
        position="right"
        disabled={isDeleting || isUploading || isDefaultMannequin}
      >
        <HorizontalFillDownloadButton
          onClick={onDeleteClick}
          disabled={isDeleting || isUploading || isDefaultMannequin}
          colorIndex={1}
          title={isDeleting ? '삭제 중...' : '마네킹 이미지 삭제'}
        >
          <UserX
            style={{
              width: '16px',
              height: '16px',
              color: 'currentColor',
              strokeWidth: 1.5,
              opacity: isDeleting ? 0.6 : 1,
            }}
          />
        </HorizontalFillDownloadButton>
      </TutorialTooltip>

      <TutorialTooltip
        content="현재 마네킹 이미지를 내 기기에 저장합니다"
        position="right"
        disabled={isDownloading}
      >
        <HorizontalFillDownloadButton
          onClick={onDownloadClick}
          disabled={isDownloading}
          title={isDownloading ? '다운로드 중...' : '마네킹 이미지 다운로드'}
          colorIndex={1}
        >
          <Download
            style={{
              width: '14px',
              height: '14px',
              color: 'currentColor',
              strokeWidth: 1.5,
              opacity: isDownloading ? 0.6 : 1,
            }}
          />
        </HorizontalFillDownloadButton>
      </TutorialTooltip>
    </ActionButtonsContainer>
  )
}

// Function to get logo-based gradient colors for buttons
const getLogoGradient = (index: number): string => {
  const gradients = [
    'linear-gradient(135deg, #274bc9 0%, #3b82f6 50%, #93c5fd 100%)', // 기본 로고 색상
    'linear-gradient(135deg, #1e40af 0%, #274bc9 50%, #3b82f6 100%)', // 어두운 톤
    'linear-gradient(135deg, #3b82f6 0%, #60a5fa 50%, #93c5fd 100%)', // 밝은 톤
    'linear-gradient(135deg, #274bc9 0%, #60a5fa 50%, #dbeafe 100%)', // 중간 톤
    'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #93c5fd 100%)', // 진한 톤
    'linear-gradient(135deg, #2563eb 0%, #60a5fa 50%, #bfdbfe 100%)', // 밝은 중간 톤
  ]
  return gradients[index % gradients.length]
}

// Function to get border color (middle color of gradient)
const getBorderColor = (index: number): string => {
  const borderColors = [
    '#3b82f6', // 기본 로고의 중간 색상
    '#274bc9', // 어두운 톤의 중간 색상
    '#60a5fa', // 밝은 톤의 중간 색상
    '#60a5fa', // 중간 톤의 중간 색상
    '#3b82f6', // 진한 톤의 중간 색상
    '#60a5fa', // 밝은 중간 톤의 중간 색상
  ]
  return borderColors[index % borderColors.length]
}

interface HorizontalFillDownloadButtonProps {
  colorIndex: number
  disabled?: boolean
}

const HorizontalFillDownloadButton = styled.button<HorizontalFillDownloadButtonProps>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  margin: 0;
  color: #ffffff;
  background: ${(props) => getLogoGradient(props.colorIndex)};
  border: none;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  font-family: 'NanumSquare', 'Raleway', sans-serif;
  font-weight: 600;
  opacity: ${(props) => (props.disabled ? 0.5 : 1)};
  pointer-events: ${(props) => (props.disabled ? 'none' : 'auto')};
  border-radius: 50%;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 15px
    ${(props) => `rgba(${hexToRgb(getBorderColor(props.colorIndex))}, 0.2)`};
  z-index: 1;

  @media (max-width: 768px) {
    width: 32px;
    height: 32px;
  }

  @media (max-width: 480px) {
    width: 28px;
    height: 28px;
  }

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px
      ${(props) => `rgba(${hexToRgb(getBorderColor(props.colorIndex))}, 0.3)`};
    filter: brightness(1.1);
  }

  &:active:not(:disabled) {
    transform: translateY(0px);
    transition: all 0.1s cubic-bezier(0.4, 0, 0.2, 1);
  }

  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px
      ${(props) => `rgba(${hexToRgb(getBorderColor(props.colorIndex))}, 0.4)`};
  }

  &:focus:not(:focus-visible) {
    box-shadow: 0 4px 15px
      ${(props) => `rgba(${hexToRgb(getBorderColor(props.colorIndex))}, 0.2)`};
  }

  /* Respect user's motion preferences */
  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover:not(:disabled) {
      transform: none;
      filter: none;
    }

    &:active:not(:disabled) {
      transform: none;
    }
  }
`

const ActionButtonsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 12;
  padding: 8px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(8px);
  border-radius: 14px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.5);

  /* 자연스러운 테두리 효과 */
  &::before {
    content: '';
    position: absolute;
    top: -1px;
    left: -1px;
    right: -1px;
    bottom: -1px;
    background: linear-gradient(
      135deg,
      rgba(59, 130, 246, 0.06) 0%,
      rgba(147, 197, 253, 0.04) 50%,
      rgba(219, 234, 254, 0.06) 100%
    );
    border-radius: 15px;
    z-index: -1;
  }

  @media (max-width: 768px) {
    padding: 6px;
    gap: 6px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(6px);

    &::before {
      border-radius: 13px;
    }
  }

  @media (max-width: 480px) {
    padding: 4px;
    gap: 4px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(4px);
    box-shadow: 0 1px 8px rgba(0, 0, 0, 0.06);

    &::before {
      border-radius: 11px;
    }
  }
`

// Helper function to convert hex to rgb
const hexToRgb = (hex: string): string => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return '0, 0, 0'

  const r = parseInt(result[1], 16)
  const g = parseInt(result[2], 16)
  const b = parseInt(result[3], 16)

  return `${r}, ${g}, ${b}`
}

export default ActionButtons
