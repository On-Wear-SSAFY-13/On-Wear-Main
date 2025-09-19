/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'

type CategoryType = 'upper' | 'lower'

interface Category {
  key: string
  label: string
}

interface CategoryTabsProps {
  selectedCategory: CategoryType
  activeSection: string
  categories: Category[]
  onCategoryChange: (category: CategoryType) => void
  onSubCategoryClick: (subCategory: string) => void
}

export default function CategoryTabs({
  selectedCategory,
  activeSection,
  categories,
  onCategoryChange,
  onSubCategoryClick,
}: CategoryTabsProps) {
  return (
    <div css={stickyTabsStyle}>
      <div css={categoryTabsStyle}>
        <button
          css={[
            categoryTabStyle,
            selectedCategory === 'upper' && activeCategoryTabStyle,
          ]}
          onClick={() => onCategoryChange('upper')}
        >
          Upper
        </button>
        <button
          css={[
            categoryTabStyle,
            selectedCategory === 'lower' && activeCategoryTabStyle,
          ]}
          onClick={() => onCategoryChange('lower')}
        >
          Lower
        </button>
      </div>

      {/* 구분선 */}
      <div css={categoryDividerStyle}></div>

      {/* 하위 카테고리 버튼들 */}
      <div css={subCategoryContainerStyle}>
        {categories.map((category) => {
          const sectionId = `${selectedCategory}/${category.key}`
          const isActive = activeSection === sectionId
          return (
            <button
              key={category.key}
              css={[
                subCategoryButtonStyle,
                isActive && activeSubCategoryButtonStyle,
              ]}
              onClick={() => onSubCategoryClick(category.key)}
            >
              {category.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const stickyTabsStyle = css`
  position: sticky;
  top: 0;
  background: #fff;
  z-index: 100;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
`

const categoryTabsStyle = css`
  display: flex;
  justify-content: center;
  margin-bottom: 0;
`

const categoryDividerStyle = css`
  width: 100%;
  height: 1px;
  background: #f0f0f0;
  margin-bottom: 20px;
`

const categoryTabStyle = css`
  padding: 12px 24px;
  border: none;
  background: transparent;
  font-size: 18px;
  font-weight: 600;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;

  &:hover {
    color: #333;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 2px;
    background: #333;
    transition: width 0.3s ease;
  }
`

const activeCategoryTabStyle = css`
  color: #333;

  &::after {
    width: 100%;
  }
`

const subCategoryContainerStyle = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
`

const subCategoryButtonStyle = css`
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 20px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    border-color: #2563eb;
    color: #333;
    color: #555;
  }
`

const activeSubCategoryButtonStyle = css`
  background: linear-gradient(135deg, #2563eb, #3b82f6);
  color: #fff;
  border: none;
  box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.1);
  opacity: 0.95;
`
