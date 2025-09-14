import React from 'react'
import styled from '@emotion/styled'

interface ActionButtonsProps {
  onUploadClick: () => void
  onSaveClick: () => void
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  onUploadClick,
  onSaveClick,
}) => {
  return (
    <ActionButtonsContainer>
      <UploadButton onClick={onUploadClick}>사진 업로드</UploadButton>
      <SaveButton onClick={onSaveClick}>코디 저장</SaveButton>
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

export default ActionButtons
