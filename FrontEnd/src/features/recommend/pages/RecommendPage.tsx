/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
// import { useState } from 'react'
import RecommendHead from '@/features/recommend/components/RecommendHead'
import RecommendBody from '@/features/recommend/components/RecommendBody'

export default function RecommendPage() {
  const nickname = '홍길동'
  return (
    <div>
      <div css={headStyle}>
        <RecommendHead nickname={nickname} />
      </div>
      <div css={bodyStyle}>
        <RecommendBody />
      </div>
    </div>
  )
}

const headStyle = css`
  display: flex;
  flex-direction: column;
  gap: 32px;
  margin-top: 32px;
  padding: 24px 0;
`
const bodyStyle = css`
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding: 24px 0;
`
