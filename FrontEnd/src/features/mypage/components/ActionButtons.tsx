import styled from '@emotion/styled'

interface ActionButtonsProps {
  onUploadClick: () => void
  onSaveClick: () => void
  onSelectClick: () => void
  isSelectionMode: boolean
  canSave: boolean
}

const ActionButtons = ({
  onUploadClick,
  onSaveClick,
  onSelectClick,
  isSelectionMode,
  canSave,
}: ActionButtonsProps) => {
  return (
    <ActionButtonsContainer>
      <UploadButton onClick={onUploadClick}>사진 업로드</UploadButton>
      {isSelectionMode ? (
        <SaveButton onClick={onSaveClick} disabled={!canSave}>
          코디 저장
        </SaveButton>
      ) : (
        <SelectButton onClick={onSelectClick}>코디 선택</SelectButton>
      )}
    </ActionButtonsContainer>
  )
}

const ActionButtonsContainer = styled.div`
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

const SaveButton = styled.button<{ disabled?: boolean }>`
  width: 96px;
  height: 32px;
  background-color: ${(props) => (props.disabled ? '#d0d0d0' : '#007bff')};
  color: #ffffff;
  border: none;
  border-radius: 4px;
  font-family: 'Signika Negative', sans-serif;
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
  font-family: 'Signika Negative', sans-serif;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;

  &:hover {
    background-color: #1e7e34;
  }
`

export default ActionButtons
