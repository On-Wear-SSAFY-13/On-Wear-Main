/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { Outlet } from 'react-router-dom'
import MainMenu from '@/common/navbar/MainMenu'

export default function MainLayout() {
  return (
    <main css={pageStyle}>
      <aside css={sidebarStyle}>
        <MainMenu />
      </aside>
      <div css={contentContainerStyle}>
        <Outlet />
      </div>
    </main>
  )
}

const pageStyle = css`
  display: flex;
  width: 100%;
  min-height: 100vh;
  margin: 0;
  padding: 0;
`

const sidebarStyle = css`
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: 280px;
  background: #fff;
  border-right: 1px solid rgba(0, 0, 0, 0.1);
  padding: 24px;
  overflow-y: auto;
  z-index: 10;
`

const contentContainerStyle = css`
  flex: 1;
  margin-left: 280px;
`
