import styled from '@emotion/styled'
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
}: ActionButtonsProps) => {
  return (
    <ActionButtonsContainer>
      <ButtonGroup>
        <UploadButton
          onClick={onUploadClick}
          disabled={isUploading || isDeleting}
        >
          {isUploading ? '변경 중...' : '마네킹 이미지 등록'}
        </UploadButton>
        <DeleteButton
          onClick={onDeleteClick}
          disabled={isDeleting || isUploading}
        >
          {isDeleting ? '삭제 중...' : '마네킹 이미지 삭제'}
        </DeleteButton>
      </ButtonGroup>
      <CoordinateButtonGroup>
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
      </CoordinateButtonGroup>
    </ActionButtonsContainer>
  )
}

const ActionButtonsContainer = styled.div`
  display: flex;
  gap: 17px;
  justify-content: center;
  align-items: center;
  margin-top: 16px;
  padding: 12px 0;
  position: sticky;
  bottom: 20px;
  z-index: 10;
`

const ButtonGroup = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`

const UploadButton = styled.button<{ disabled?: boolean }>`
  width: 130px;
  height: 32px;
  background-color: ${(props) => (props.disabled ? '#d0d0d0' : '#404040')};
  color: #ffffff;
  border: none;
  border-radius: 4px;
  font-family: 'NanumSquare', sans-serif;
  font-weight: 600;
  font-size: 13px;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  white-space: nowrap;

  &:hover {
    background-color: ${(props) => (props.disabled ? '#d0d0d0' : '#333333')};
  }
`

const DeleteButton = styled.button<{ disabled?: boolean }>`
  width: 130px;
  height: 32px;
  background-color: ${(props) => (props.disabled ? '#d0d0d0' : '#dc3545')};
  color: #ffffff;
  border: none;
  border-radius: 4px;
  font-family: 'NanumSquare', sans-serif;
  font-weight: 600;
  font-size: 14px;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  white-space: nowrap;

  &:hover {
    background-color: ${(props) => (props.disabled ? '#d0d0d0' : '#c82333')};
  }
`

const SaveButton = styled.button<{ disabled?: boolean }>`
  width: 96px;
  height: 32px;
  background-color: ${(props) => (props.disabled ? '#d0d0d0' : '#007bff')};
  color: #ffffff;
  border: none;
  border-radius: 4px;
  font-family: 'NanumSquare', sans-serif;
  font-weight: 600;
  font-size: 14px;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  transition: background-color 0.3s;

  &:hover {
    background-color: ${(props) => (props.disabled ? '#d0d0d0' : '#0056b3')};
  }
`

const SelectButton = styled.button`
  width: 96px;
  height: 32px;
  background-color: #28a745;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  font-family: 'NanumSquare', sans-serif;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;

  &:hover {
    background-color: #1e7e34;
  }
`

const CoordinateButtonGroup = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`

const DownloadButton = styled.button<{ disabled?: boolean }>`
  width: 40px;
  height: 32px;
  background-color: ${(props) => (props.disabled ? '#d0d0d0' : '#6c757d')};
  color: #ffffff;
  border: none;
  border-radius: 4px;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  transition:
    background-color 0.3s,
    opacity 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background-color: ${(props) => (props.disabled ? '#d0d0d0' : '#5a6268')};
  }

  &:disabled {
    opacity: 0.6;
  }
`

export default ActionButtons
