/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
// import { useState } from 'react'
import RecommendHead from '@/features/recommend/components/RecommendHead'
import RecommendBody from '@/features/recommend/components/RecommendBody'
import IsHotItemsBody from '@/features/recommend/components/IsHotItemsBody'
import { useAuthStore } from '@/common/auth'

export default function RecommendPage() {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn)
  const member = useAuthStore((state) => state.member)

  return (
    <div>
      <div css={headStyle}>
        <RecommendHead member={member} />
      </div>
      <div css={bodyStyle}>
        {isLoggedIn && member ? <RecommendBody /> : <IsHotItemsBody />}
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
