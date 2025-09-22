/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import MainMenu from '@/common/navbar/MainMenu'
import SearchModal from '@/features/search/pages/SearchModal'
import NeedLoginToast from '@/common/components/NeedLoginToast'
import { useToastStore } from '@/common/stores/toastStore'

export default function MainLayout() {
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false)
  const { show, message, hideToast } = useToastStore()

  const handleSearchClick = () => {
    setIsSearchModalOpen(true)
  }

  const handleSearchModalClose = () => {
    setIsSearchModalOpen(false)
  }

  return (
    <main css={pageStyle}>
      <aside css={sidebarStyle}>
        <MainMenu onSearchClick={handleSearchClick} />
      </aside>
      <div css={contentContainerStyle}>
        <Outlet />
      </div>

      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={handleSearchModalClose}
      />

      <NeedLoginToast show={show} onClose={hideToast} message={message} />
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
