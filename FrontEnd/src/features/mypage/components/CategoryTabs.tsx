import styled from '@emotion/styled'

interface CategoryTabsProps {
  activeCategory: '전체' | '상의' | '하의'
  onCategoryClick: (category: '전체' | '상의' | '하의') => void
}

const CategoryTabs = ({
  activeCategory,
  onCategoryClick,
}: CategoryTabsProps) => {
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
  margin-bottom: 10px; /* FHD 호환성을 위해 기본 여백 대폭 축소 */
  padding: 6px 0; /* 패딩도 축소하여 컴팩트하게 */

  /* 큰 화면 (height ≥ 1200px) - 4K, 큰 모니터 */
  @media (min-height: 1200px) {
    margin-bottom: 16px;
    padding: 8px 0;
  }

  /* 중간 화면 (height: 900px-1199px) - QHD, 큰 노트북 */
  @media (min-height: 900px) and (max-height: 1199px) {
    margin-bottom: 12px;
    padding: 6px 0;
  }

  /* 표준 화면 (height: 768px-899px) - FHD, 표준 노트북 */
  @media (min-height: 768px) and (max-height: 899px) {
    margin-bottom: 8px; /* FHD에서 더 컴팩트하게 */
    padding: 4px 0;
  }

  /* 작은 화면 (height < 768px) - HD, 작은 노트북, 태블릿 */
  @media (max-height: 767px) {
    margin-bottom: 6px;
    padding: 4px 0;
  }

  /* 모바일 너비 추가 고려 */
  @media (max-width: 480px) {
    margin-bottom: 8px;
    padding: 4px 0;
  }
`

const CategoryTabButtons = styled.div`
  display: flex;
  background: rgba(255, 255, 255, 0.7); /* 배경 불투명도 증가 */
  backdrop-filter: blur(20px);
  border: 1px solid rgba(237, 237, 237, 0.5); /* 테두리 더 명확하게 */
  border-radius: 100px;
  padding: 6px; /* 패딩 증가로 버튼 크기 확보 */
  width: 294px;
  height: 35px; /* 높이 증가 */
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08); /* 그림자 추가로 구분감 증대 */
  transition: all 0.2s ease;

  /* 데스크탑 (1200px 이상) */
  @media (min-width: 1201px) {
    height: 38px;
    padding: 7px;
    width: 310px;
  }

  /* 노트북 화면 (769px ~ 1200px) */
  @media (min-width: 769px) and (max-width: 1200px) {
    height: 33px;
    padding: 5px;
    width: 285px;
  }

  /* 태블릿 (769px 이하) */
  @media (max-width: 768px) {
    height: 36px;
    padding: 6px;
    width: 300px;
  }

  /* 모바일 (480px 이하) */
  @media (max-width: 480px) {
    height: 34px;
    padding: 5px;
    width: 280px;
  }
`

const CategoryTab = styled.button<{ $active?: boolean }>`
  flex: 1;
  height: 23px; /* 높이 증가 */
  border: none;
  border-radius: 100px;
  background: ${(props) => (props.$active ? '#ededed' : 'transparent')};
  color: ${(props) => (props.$active ? '#404040' : '#8c8c8c')};
  font-family: 'NanumSquare', sans-serif;
  font-weight: ${(props) => (props.$active ? 590 : 510)};
  font-size: 11px; /* 폰트 크기 증가 */
  letter-spacing: ${(props) => (props.$active ? '-0.1px' : '0px')};
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 23px; /* 최소 높이 보장 */

  &:hover {
    background: ${(props) =>
      props.$active ? '#e0e0e0' : 'rgba(237, 237, 237, 0.4)'};
    transform: translateY(-1px); /* 호버 시 살짝 위로 이동 효과 */
  }

  &:active {
    transform: translateY(0); /* 클릭 시 원래 위치 */
  }

  /* 데스크탑 (1200px 이상) */
  @media (min-width: 1201px) {
    height: 26px;
    font-size: 12px;
    min-height: 26px;
  }

  /* 노트북 화면 (769px ~ 1200px) */
  @media (min-width: 769px) and (max-width: 1200px) {
    height: 21px;
    font-size: 10px;
    min-height: 21px;
  }

  /* 태블릿 (769px 이하) */
  @media (max-width: 768px) {
    height: 24px;
    font-size: 11px;
    min-height: 24px;
  }

  /* 모바일 (480px 이하) */
  @media (max-width: 480px) {
    height: 22px;
    font-size: 10px;
    min-height: 22px;
  }
`

export default CategoryTabs
