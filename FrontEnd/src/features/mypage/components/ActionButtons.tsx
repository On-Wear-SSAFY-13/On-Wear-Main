import styled from '@emotion/styled'
import { css } from '@emotion/react'
import { Download } from 'lucide-react'

interface ActionButtonsProps {
  onUploadClick: () => void
  onDeleteClick: () => void
  onSaveClick: () => void
  onSelectClick: () => void
  onDownloadClick: () => void
  isSelectionMode: boolean
  canSave: boolean
  isUploading?: boolean
  isDeleting?: boolean
  isDownloading?: boolean
  isDefaultMannequin?: boolean // 디폴트 마네킹인지 여부
}

const ActionButtons = ({
  onUploadClick,
  onDeleteClick,
  onSaveClick,
  onSelectClick,
  onDownloadClick,
  isSelectionMode,
  canSave,
  isUploading = false,
  isDeleting = false,
  isDownloading = false,
  isDefaultMannequin = false,
}: ActionButtonsProps) => {
  return (
    <ActionButtonsContainer>
      <UploadButton
        onClick={onUploadClick}
        disabled={isUploading || isDeleting}
      >
        {isUploading ? '변경 중...' : '마네킹 이미지 등록'}
      </UploadButton>
      <DeleteButton
        onClick={onDeleteClick}
        disabled={isDeleting || isUploading || isDefaultMannequin}
      >
        {isDeleting ? '삭제 중...' : '마네킹 이미지 삭제'}
      </DeleteButton>
      {isSelectionMode ? (
        <SaveButton onClick={onSaveClick} disabled={!canSave}>
          코디 저장
        </SaveButton>
      ) : (
        <SelectButton onClick={onSelectClick}>코디 선택</SelectButton>
      )}
      <DownloadButton
        onClick={onDownloadClick}
        disabled={isDownloading}
        title={isDownloading ? '다운로드 중...' : '마네킹 이미지 다운로드'}
      >
        <Download
          style={{
            width: '16px',
            height: '16px',
            color: '#ffffff',
            strokeWidth: 1.5,
            opacity: isDownloading ? 0.6 : 1,
          }}
        />
      </DownloadButton>
    </ActionButtonsContainer>
  )
}

// Base button styles
const BaseButtonStyles = css`
  font-family: 'NanumSquare', sans-serif;
  font-weight: 700;
  font-size: 12px;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  cursor: pointer;
  white-space: nowrap;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`

// Neumorphism button style
const createNeumorphismEffect = (color: string) => css`
  color: ${color};
  border-radius: 5px;
  padding: 10px 25px;
  background: transparent;
  transition: all 0.3s ease;
  position: relative;
  box-shadow:
    inset 2px 2px 2px 0px rgba(255, 255, 255, 0.5),
    7px 7px 20px 0px rgba(0, 0, 0, 0.1),
    4px 4px 5px 0px rgba(0, 0, 0, 0.1);
  outline: none;
  border: none;

  &:after {
    position: absolute;
    content: '';
    width: 0;
    height: 100%;
    top: 0;
    left: 0;
    direction: rtl;
    z-index: -1;
    box-shadow:
      -7px -7px 20px 0px rgba(255, 255, 255, 0.6),
      -4px -4px 5px 0px rgba(255, 255, 255, 0.6),
      7px 7px 20px 0px rgba(0, 0, 0, 0.13),
      4px 4px 5px 0px rgba(0, 0, 0, 0.07);
    transition: all 0.3s ease;
  }

  &:hover:not(:disabled) {
    &:after {
      left: auto;
      right: 0;
      width: 100%;
    }
  }

  &:active:not(:disabled) {
    top: 2px;
  }

  &:disabled {
    &:after {
      display: none;
    }
  }
`

const ActionButtonsContainer = styled.div`
  display: flex;
  gap: 16px;
  justify-content: center;
  align-items: center;
  margin-top: 24px;
  padding: 16px 24px;
  position: sticky;
  bottom: 20px;
  z-index: 10;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.1),
    0 4px 16px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.2);
`

const UploadButton = styled.button<{ disabled?: boolean }>`
  ${BaseButtonStyles}
  ${createNeumorphismEffect('#667eea')}
  width: 140px;
  height: 44px;

  &:disabled {
    background-color: #cccccc;
    color: #999999;
    box-shadow: none;
  }
`

const DeleteButton = styled.button<{ disabled?: boolean }>`
  ${BaseButtonStyles}
  ${createNeumorphismEffect('#ff6b6b')}
  width: 140px;
  height: 44px;

  &:disabled {
    background-color: #cccccc !important;
    color: #999999 !important;
    box-shadow: none !important;
    cursor: not-allowed !important;

    &:after {
      display: none !important;
    }

    &:hover {
      background-color: #cccccc !important;
      color: #999999 !important;
      box-shadow: none !important;
    }

    &:active {
      top: 0 !important;
      transform: none !important;
    }
  }
`

const SaveButton = styled.button<{ disabled?: boolean }>`
  ${BaseButtonStyles}
  ${createNeumorphismEffect('#00b894')}
  width: 100px;
  height: 44px;
  font-size: 13px;

  &:disabled {
    background-color: #cccccc;
    color: #999999;
    box-shadow: none;
  }
`

const SelectButton = styled.button`
  ${BaseButtonStyles}
  ${createNeumorphismEffect('#56ab2f')}
  width: 100px;
  height: 44px;
  font-size: 13px;
`

const DownloadButton = styled.button<{ disabled?: boolean }>`
  font-family: 'NanumSquare', sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  appearance: none;
  background-color: ${(props) => (props.disabled ? '#cccccc' : '#e17055')};
  color: ${(props) => (props.disabled ? '#999' : '#ffffff')};
  border-radius: 50%;
  border: none;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  position: relative;
  transition:
    transform ease-in 0.1s,
    box-shadow ease-in 0.25s;
  box-shadow: ${(props) =>
    props.disabled ? 'none' : '0 2px 25px rgba(225, 112, 85, 0.5)'};
  overflow: hidden;

  &:focus {
    outline: 0;
  }

  &:active:not(:disabled) {
    transform: scale(0.9);
    background-color: #d63031;
    box-shadow: 0 2px 25px rgba(225, 112, 85, 0.2);
  }

  &:disabled {
    opacity: 0.6;
  }
`

export default ActionButtons
