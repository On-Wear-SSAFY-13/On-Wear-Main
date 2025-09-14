import React from 'react'
import styled from '@emotion/styled'

interface TabButtonsProps {
  activeTab: 'wishlist' | 'mycodi'
  onTabClick: (tab: 'wishlist' | 'mycodi') => void
}

const TabButtons: React.FC<TabButtonsProps> = ({ activeTab, onTabClick }) => {
  return (
    <TabContainer>
      <TabButtonsWrapper>
        <Tab
          $active={activeTab === 'wishlist'}
          onClick={() => onTabClick('wishlist')}
        >
          찜 목록
        </Tab>
        <Tab
          $active={activeTab === 'mycodi'}
          onClick={() => onTabClick('mycodi')}
        >
          내 코디 목록
        </Tab>
      </TabButtonsWrapper>
    </TabContainer>
  )
}

const TabContainer = styled.div`
  margin-bottom: 12px;
`

const TabButtonsWrapper = styled.div`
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

export default TabButtons
