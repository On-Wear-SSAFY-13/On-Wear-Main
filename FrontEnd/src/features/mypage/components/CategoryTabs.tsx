import styled from '@emotion/styled'
import { type ReactNode } from 'react'

interface CategoryTabsProps {
  activeCategory: '전체' | '상의' | '하의'
  onCategoryClick: (category: '전체' | '상의' | '하의') => void
  isSelectionMode: boolean
  onSelectClick: () => void
  onSaveClick: () => void
  onCancelClick: () => void
  canSave: boolean
}

const CategoryTabs = ({
  activeCategory,
  onCategoryClick,
  isSelectionMode,
  onSelectClick,
  onSaveClick,
  onCancelClick,
  canSave,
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
      <CoordinationButton>
        {isSelectionMode ? (
          <ButtonGroup>
            <CoordinationActionButton
              onClick={onSaveClick}
              disabled={!canSave}
              colorIndex={1}
              width="80px"
            >
              코디 저장
            </CoordinationActionButton>
            <CoordinationActionButton
              onClick={onCancelClick}
              disabled={false}
              colorIndex={1}
              width="60px"
            >
              취소
            </CoordinationActionButton>
          </ButtonGroup>
        ) : (
          <CoordinationActionButton
            onClick={onSelectClick}
            disabled={false}
            colorIndex={1}
            width="100px"
          >
            코디 선택
          </CoordinationActionButton>
        )}
      </CoordinationButton>
    </CategoryTabContainer>
  )
}

const CategoryTabContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px; /* FHD 호환성을 위해 기본 여백 대폭 축소 */
  padding: 6px 0; /* 패딩도 축소하여 컴팩트하게 */
  background: transparent;

  /* 큰 화면 (height ≥ 1200px) - 4K, 큰 모니터 */
  @media (min-height: 1200px) {
    margin-bottom: 16px;
    padding: 8px 0;
    gap: 16px;
  }

  /* 중간 화면 (height: 900px-1199px) - QHD, 큰 노트북 */
  @media (min-height: 900px) and (max-height: 1199px) {
    margin-bottom: 12px;
    padding: 6px 0;
    gap: 14px;
  }

  /* 표준 화면 (height: 768px-899px) - FHD, 표준 노트북 */
  @media (min-height: 768px) and (max-height: 899px) {
    margin-bottom: 8px; /* FHD에서 더 컴팩트하게 */
    padding: 4px 0;
    gap: 12px;
  }

  /* 작은 화면 (height < 768px) - HD, 작은 노트북, 태블릿 */
  @media (max-height: 767px) {
    margin-bottom: 6px;
    padding: 4px 0;
    gap: 10px;
  }

  /* 모바일 너비 추가 고려 */
  @media (max-width: 480px) {
    margin-bottom: 8px;
    padding: 4px 0;
    gap: 8px;
    flex-direction: column;
    align-items: stretch;
  }
`

const CategoryTabButtons = styled.div`
  display: flex;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 100px;
  padding: 6px;
  width: 310px;
  height: 40px;
  align-items: center;
  box-shadow: 0 4px 20px rgba(39, 75, 201, 0.12);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 6px 25px rgba(39, 75, 201, 0.2);
    transform: translateY(-1px);
  }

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
  min-height: 28px;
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

const CoordinationButton = styled.div`
  display: flex;
  align-items: center;

  /* 모바일에서는 전체 너비 사용 */
  @media (max-width: 480px) {
    width: 100%;
    justify-content: center;
  }
`

const ButtonGroup = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;

  /* 모바일에서는 스택 레이아웃 */
  @media (max-width: 480px) {
    flex-direction: column;
    gap: 6px;
    width: 100%;
  }
`

// CoordinationActionButton interfaces and component
interface CoordinationActionButtonProps {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  colorIndex?: number
  width?: string
  className?: string
  title?: string
}

const CoordinationActionButton = ({
  children,
  onClick,
  disabled = false,
  colorIndex = 0,
  width = '140px',
  className,
  title,
}: CoordinationActionButtonProps) => {
  return (
    <StyledCoordinationActionButton
      onClick={onClick}
      disabled={disabled}
      colorIndex={colorIndex}
      width={width}
      className={className}
      title={title}
    >
      {children}
    </StyledCoordinationActionButton>
  )
}

interface StyledCoordinationActionButtonProps {
  colorIndex: number
  width: string
}

const StyledCoordinationActionButton = styled.button<StyledCoordinationActionButtonProps>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 15px 20px;
  margin: 8px 0;
  color: #ffffff;
  text-decoration: none;
  text-transform: uppercase;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  letter-spacing: 1.5px;
  overflow: hidden;
  background: ${(props) => getLogoGradient(props.colorIndex)};
  border: none;
  border-radius: 12px;
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  width: ${(props) => props.width};
  height: 40px;
  font-size: 10px;
  font-family: 'NanumSquare', 'Raleway', sans-serif;
  font-weight: 600;
  opacity: ${(props) => (props.disabled ? 0.5 : 1)};
  pointer-events: ${(props) => (props.disabled ? 'none' : 'auto')};
  box-shadow: 0 4px 15px
    ${(props) => `rgba(${hexToRgb(getBorderColor(props.colorIndex))}, 0.2)`};
  white-space: nowrap;
  z-index: 1;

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

  /* Responsive design */
  @media (max-width: 768px) {
    padding: 12px 16px;
    letter-spacing: 1px;
    font-size: 11px;
  }

  @media (max-width: 480px) {
    padding: 10px 14px;
    letter-spacing: 0.5px;
    font-size: 10px;
  }
`

// Function to get logo-based gradient colors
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

// Helper function to convert hex to rgb
const hexToRgb = (hex: string): string => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return '0, 0, 0'

  const r = parseInt(result[1], 16)
  const g = parseInt(result[2], 16)
  const b = parseInt(result[3], 16)

  return `${r}, ${g}, ${b}`
}

export default CategoryTabs
