import styled from '@emotion/styled'

interface TabButtonsProps {
  activeTab: 'wishlist' | 'mycodi'
  onTabClick: (tab: 'wishlist' | 'mycodi') => void
}

const TabButtons = ({ activeTab, onTabClick }: TabButtonsProps) => {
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
  margin-bottom: 8px; /* FHD 해상도 호환성을 위해 여백 축소 */
  background: transparent;
`

const TabButtonsWrapper = styled.div`
  display: flex;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 100px;
  padding: 6px;
  width: 220px;
  height: 40px;
  align-items: center;
  box-shadow: 0 4px 20px rgba(39, 75, 201, 0.15);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 6px 25px rgba(39, 75, 201, 0.25);
    transform: translateY(-1px);
  }
`

const Tab = styled.button<{ $active?: boolean }>`
  flex: 1;
  height: 28px;
  border: none;
  border-radius: 100px;
  background: ${(props) =>
    props.$active
      ? 'linear-gradient(135deg, #274bc9 0%, #3b82f6 50%, #93c5fd 100%)'
      : 'transparent'};
  color: ${(props) => (props.$active ? 'white' : '#6b7280')};
  font-family: 'NanumSquare', sans-serif;
  font-weight: ${(props) => (props.$active ? 700 : 500)};
  font-size: 11px;
  letter-spacing: ${(props) => (props.$active ? '0.2px' : '0px')};
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-shadow: ${(props) =>
    props.$active ? '0 2px 10px rgba(39, 75, 201, 0.3)' : 'none'};

  &:hover {
    background: ${(props) =>
      props.$active
        ? 'linear-gradient(135deg, #274bc9 0%, #3b82f6 50%, #93c5fd 100%)'
        : 'rgba(39, 75, 201, 0.1)'};
    transform: ${(props) => (props.$active ? 'translateY(-1px)' : 'none')};
    box-shadow: ${(props) =>
      props.$active
        ? '0 4px 15px rgba(39, 75, 201, 0.4)'
        : '0 2px 8px rgba(39, 75, 201, 0.15)'};
  }

  &:active {
    transform: translateY(0);
  }
`

export default TabButtons
