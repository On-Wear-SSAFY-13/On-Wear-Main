import { useState, useEffect } from 'react'
import styled from '@emotion/styled'

interface PriceRange {
  min: number
  max: number
}

interface PriceFilterProps {
  onPriceRangesChange: (ranges: PriceRange[]) => void
  priceRanges?: PriceRange[] // 현재 선택된 가격 범위들
}

// 상수 정의
const PRICE_RANGES = {
  'under-30k': { min: 0, max: 30000 },
  '30k-50k': { min: 30000, max: 50000 },
  '50k-80k': { min: 50000, max: 80000 },
  '80k-100k': { min: 80000, max: 100000 },
  'over-100k': { min: 100000, max: 999999 },
} as const

const PRICE_BUTTONS = [
  { key: 'under-30k', label: '~3만원' },
  { key: '30k-50k', label: '3만원~5만원' },
  { key: '50k-80k', label: '5만원~8만원' },
  { key: '80k-100k', label: '8만원~10만원' },
  { key: 'over-100k', label: '10만원~' },
  { key: 'custom', label: '직접 입력' },
] as const

const DEFAULT_CUSTOM_RANGE = { min: 0, max: 99999 }

export default function PriceFilter({
  onPriceRangesChange,
  priceRanges = [],
}: PriceFilterProps) {
  const [internalSelectedPriceRanges, setInternalSelectedPriceRanges] =
    useState<Set<string>>(new Set())
  const [customPriceRange, setCustomPriceRange] = useState(DEFAULT_CUSTOM_RANGE)

  // prop으로 받은 priceRanges를 기반으로 현재 선택된 범위 계산
  const getCurrentSelectedRanges = (): Set<string> => {
    if (priceRanges.length === 0) return internalSelectedPriceRanges

    const ranges = new Set<string>()
    priceRanges.forEach((range) => {
      // 미리 정의된 범위와 매칭
      Object.entries(PRICE_RANGES).forEach(([key, value]) => {
        if (value.min === range.min && value.max === range.max) {
          ranges.add(key)
        }
      })
      // 커스텀 범위인지 확인
      if (!ranges.size && (range.min !== 0 || range.max !== 999999)) {
        ranges.add('custom')
        setCustomPriceRange(range)
      }
    })
    return ranges
  }

  const currentSelectedRanges = getCurrentSelectedRanges()

  // prop이 변경될 때 내부 상태 동기화
  useEffect(() => {
    if (priceRanges.length === 0) {
      setInternalSelectedPriceRanges(new Set())
    } else {
      const ranges = new Set<string>()
      priceRanges.forEach((range) => {
        // 미리 정의된 범위와 매칭
        Object.entries(PRICE_RANGES).forEach(([key, value]) => {
          if (value.min === range.min && value.max === range.max) {
            ranges.add(key)
          }
        })
        // 커스텀 범위인지 확인
        if (!ranges.size && (range.min !== 0 || range.max !== 999999)) {
          ranges.add('custom')
          setCustomPriceRange(range)
        }
      })
      setInternalSelectedPriceRanges(ranges)
    }
  }, [priceRanges])

  // 선택된 범위들을 PriceRange 배열로 변환하는 헬퍼 함수
  const convertToPriceRanges = (ranges: Set<string>): PriceRange[] => {
    const selectedRanges: PriceRange[] = Array.from(ranges)
      .filter((rangeKey) => rangeKey !== 'custom')
      .map((rangeKey) => PRICE_RANGES[rangeKey as keyof typeof PRICE_RANGES])

    if (ranges.has('custom')) {
      selectedRanges.push(customPriceRange)
    }

    return selectedRanges
  }

  const handlePriceRangeSelect = (range: string) => {
    const newSelectedRanges = new Set(currentSelectedRanges)

    if (range === 'custom') {
      // 직접 입력 토글
      if (newSelectedRanges.has('custom')) {
        newSelectedRanges.delete('custom')
      } else {
        newSelectedRanges.clear()
        newSelectedRanges.add('custom')
      }
    } else {
      // 가격대 토글
      if (newSelectedRanges.has(range)) {
        newSelectedRanges.delete(range)
      } else {
        newSelectedRanges.delete('custom')
        newSelectedRanges.add(range)
      }
    }

    setInternalSelectedPriceRanges(newSelectedRanges)
    onPriceRangesChange(convertToPriceRanges(newSelectedRanges))
  }

  const handleCustomPriceChange = (field: 'min' | 'max', value: number) => {
    let newRange = { ...customPriceRange, [field]: value }

    // 유효성 검증: 최솟값이 최댓값을 넘지 않도록 조정
    if (field === 'min' && value > customPriceRange.max) {
      newRange = { min: value, max: value }
    } else if (field === 'max' && value < customPriceRange.min) {
      newRange = { min: customPriceRange.min, max: customPriceRange.min }
    }

    setCustomPriceRange(newRange)

    // 커스텀 범위가 선택되어 있으면 즉시 반영
    if (currentSelectedRanges.has('custom')) {
      const newSelectedRanges = new Set(currentSelectedRanges)
      onPriceRangesChange(convertToPriceRanges(newSelectedRanges))
    }
  }

  return (
    <PriceFilterContainer>
      <PriceButtons>
        {PRICE_BUTTONS.map((button) => (
          <PriceButton
            key={button.key}
            isActive={currentSelectedRanges.has(button.key)}
            onClick={() => handlePriceRangeSelect(button.key)}
          >
            {button.label}
          </PriceButton>
        ))}
      </PriceButtons>

      {currentSelectedRanges.has('custom') && (
        <CustomPriceRange>
          <PriceLabel>가격 범위</PriceLabel>
          <PriceInput
            type="number"
            placeholder="최소"
            min="0"
            max={customPriceRange.max}
            value={customPriceRange.min || ''}
            onChange={(e) =>
              handleCustomPriceChange('min', parseInt(e.target.value) || 0)
            }
          />
          <PriceLabel>~</PriceLabel>
          <PriceInput
            type="number"
            placeholder="최대"
            min={customPriceRange.min}
            value={
              customPriceRange.max === DEFAULT_CUSTOM_RANGE.max
                ? ''
                : customPriceRange.max
            }
            onChange={(e) =>
              handleCustomPriceChange(
                'max',
                parseInt(e.target.value) || DEFAULT_CUSTOM_RANGE.max,
              )
            }
          />
          <PriceLabel>원</PriceLabel>
        </CustomPriceRange>
      )}
    </PriceFilterContainer>
  )
}

// 스타일 컴포넌트
const PriceFilterContainer = styled.div`
  padding: 0;
  margin: 0;
`

const PriceButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`

const PriceButton = styled.button<{ isActive: boolean }>`
  padding: 8px 16px;
  border: 1px solid ${(props) => (props.isActive ? '#007bff' : '#e9ecef')};
  border-radius: 20px;
  background: ${(props) => (props.isActive ? '#007bff' : 'white')};
  color: ${(props) => (props.isActive ? 'white' : '#666')};
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #007bff;
    color: ${(props) => (props.isActive ? 'white' : '#007bff')};
    background: ${(props) => (props.isActive ? '#0056b3' : '#f8f9fa')};
  }
`

const CustomPriceRange = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
`

const PriceInput = styled.input`
  width: 100px;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  text-align: center;
  background: white;

  &:focus {
    outline: none;
    border-color: #6c757d;
    box-shadow: 0 0 0 2px rgba(108, 117, 125, 0.1);
  }
`

const PriceLabel = styled.span`
  font-size: 14px;
  color: #666;
  font-weight: 500;
`
