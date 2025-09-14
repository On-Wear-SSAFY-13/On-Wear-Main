import React from 'react'
import styled from '@emotion/styled'

interface CategoryTabsProps {
  activeCategory: '전체' | '상의' | '하의'
  onCategoryClick: (category: '전체' | '상의' | '하의') => void
}

const CategoryTabs: React.FC<CategoryTabsProps> = ({
  activeCategory,
  onCategoryClick,
}) => {
  return (
    <CategoryTabContainer>
      <CategoryTabButtons>
        <CategoryTab
          $active={activeCategory === '전체'}
          onClick={() => onCategoryClick('전체')}
        >
          전체
        </CategoryTab>
        <CategoryTab
          $active={activeCategory === '상의'}
          onClick={() => onCategoryClick('상의')}
        >
          상의
        </CategoryTab>
        <CategoryTab
          $active={activeCategory === '하의'}
          onClick={() => onCategoryClick('하의')}
        >
          하의
        </CategoryTab>
      </CategoryTabButtons>
    </CategoryTabContainer>
  )
}

const CategoryTabContainer = styled.div`
  margin-bottom: 6px;

  @media (max-width: 768px) {
    margin-bottom: 8px;
  }

  @media (max-width: 480px) {
    margin-bottom: 6px;
  }
`

const CategoryTabButtons = styled.div`
  display: flex;
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(237, 237, 237, 0.3);
  border-radius: 100px;
  padding: 4px;
  width: 294px;
  height: 27px;
  align-items: center;
`

const CategoryTab = styled.button<{ $active?: boolean }>`
  flex: 1;
  height: 19px;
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

export default CategoryTabs
