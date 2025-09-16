import { NavLink } from 'react-router-dom'
import { useState } from 'react'
import styled from '@emotion/styled'
import Logo from '@/common/navbar/Logo'
import Google from '@/common/assets/Google__G__logo.svg'
import { useAuthStore, startGoogleLogin } from '@/common/auth'
import SearchModal from '@/features/search/pages/SearchModal'

// ========================================
// Styled Components
// ========================================
const Header = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  width: 100%;
  height: 76px;
  z-index: 50;
  background: #fff;
  border-bottom: 1px solid #eee;
`

const Inner = styled.div`
  width: 100%;
  height: 100%;
  padding: 10px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
`

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`

const StyledNavLink = styled(NavLink)`
  padding: 6px 10px;
  border-radius: 10px;
  color: #222;
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
  transition:
    background-color 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    background: #f5f6f7;
    box-shadow:
      0 1px 2px 0 rgba(60, 64, 67, 0.3),
      0 1px 3px 1px rgba(60, 64, 67, 0.15);
  }

  &.active {
    background: #eef6ff;
    color: #0a69c7;
  }
`

const GoogleLoginButton = styled.button`
  -moz-user-select: none;
  -webkit-user-select: none;
  -ms-user-select: none;
  -webkit-appearance: none;
  background-color: WHITE;
  background-image: none;
  border: 1px solid #747775;
  -webkit-border-radius: 4px;
  border-radius: 4px;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  color: #1f1f1f;
  cursor: pointer;
  font-family: 'Roboto', arial, sans-serif;
  font-size: 14px;
  height: 40px;
  letter-spacing: 0.25px;
  outline: none;
  overflow: hidden;
  padding: 0 12px;
  position: relative;
  text-align: center;
  -webkit-transition:
    background-color 0.218s,
    border-color 0.218s,
    box-shadow 0.218s;
  transition:
    background-color 0.218s,
    border-color 0.218s,
    box-shadow 0.218s;
  vertical-align: middle;
  white-space: nowrap;
  width: auto;
  max-width: 400px;
  min-width: min-content;

  .gsi-material-button-icon {
    height: 20px;
    margin-right: 12px;
    min-width: 20px;
    width: 20px;
  }

  .gsi-material-button-content-wrapper {
    -webkit-align-items: center;
    align-items: center;
    display: flex;
    -webkit-flex-direction: row;
    flex-direction: row;
    -webkit-flex-wrap: nowrap;
    flex-wrap: nowrap;
    height: 100%;
    justify-content: space-between;
    position: relative;
    width: 100%;
  }

  .gsi-material-button-contents {
    -webkit-flex-grow: 1;
    flex-grow: 1;
    font-family: 'Roboto', arial, sans-serif;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: top;
  }

  .gsi-material-button-state {
    -webkit-transition: opacity 0.218s;
    transition: opacity 0.218s;
    bottom: 0;
    left: 0;
    opacity: 0;
    position: absolute;
    right: 0;
    top: 0;
  }

  &:disabled {
    cursor: default;
    background-color: #ffffff61;
    border-color: #1f1f1f1f;
  }

  &:disabled .gsi-material-button-contents {
    opacity: 38%;
  }

  &:disabled .gsi-material-button-icon {
    opacity: 38%;
  }

  &:not(:disabled):active .gsi-material-button-state,
  &:not(:disabled):focus .gsi-material-button-state {
    background-color: #303030;
    opacity: 12%;
  }

  &:not(:disabled):hover {
    -webkit-box-shadow:
      0 1px 2px 0 rgba(60, 64, 67, 0.3),
      0 1px 3px 1px rgba(60, 64, 67, 0.15);
    box-shadow:
      0 1px 2px 0 rgba(60, 64, 67, 0.3),
      0 1px 3px 1px rgba(60, 64, 67, 0.15);
  }

  &:not(:disabled):hover .gsi-material-button-state {
    background-color: #303030;
    opacity: 8%;
  }
`

const LogoutButton = styled.button`
  background-color: white;
  border: 1px solid #747775;
  border-radius: 4px;
  color: #1f1f1f;
  cursor: pointer;
  font-family:
    'NanumSquareR',
    'Noto Sans KR',
    system-ui,
    -apple-system,
    sans-serif;
  font-size: 14px;
  font-weight: 500;
  height: 40px;
  padding: 0 12px;
  transition:
    background-color 0.2s ease,
    box-shadow 0.2s ease;
  white-space: nowrap;

  &:hover {
    background-color: #f5f6f7;
    box-shadow:
      0 1px 2px 0 rgba(60, 64, 67, 0.3),
      0 1px 3px 1px rgba(60, 64, 67, 0.15);
  }

  &:disabled {
    cursor: default;
    background-color: #ffffff61;
    border-color: #1f1f1f1f;
    opacity: 0.38;
  }
`

const SearchButton = styled.div`
  padding: 6px 10px;
  border-radius: 10px;
  color: #222;
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
  background: none;
  border: none;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    background: #f5f6f7;
    box-shadow:
      0 1px 2px 0 rgba(60, 64, 67, 0.3),
      0 1px 3px 1px rgba(60, 64, 67, 0.15);
  }
`

// ========================================
// Component
// ========================================
export default function Navbar() {
  // Zustand 스토어에서 인증 상태 가져오기
  const { isLoggedIn, logout: storeLogout } = useAuthStore()

  // 검색 모달 상태 관리
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false)

  const handleSearchClick = () => {
    setIsSearchModalOpen(true)
  }

  const handleSearchModalClose = () => {
    setIsSearchModalOpen(false)
  }

  return (
    <>
      <Header>
        <Inner>
          {/* Left: 로고 */}
          <Logo />

          {/* Right: 액션 영역 */}
          <Actions>
            <SearchButton onClick={handleSearchClick}>🔍︎</SearchButton>

            <StyledNavLink to="/ranking">Ranking</StyledNavLink>

            <StyledNavLink to="/recommend">Recommend</StyledNavLink>

            {isLoggedIn && <StyledNavLink to="/mypage">MyPage</StyledNavLink>}

            {!isLoggedIn ? (
              <GoogleLoginButton type="button" onClick={startGoogleLogin}>
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <img
                      src={Google}
                      alt="Google Logo"
                      style={{ width: 20, height: 20 }}
                    />
                  </div>
                  <div className="gsi-material-button-contents">Sign In</div>
                  <div className="gsi-material-button-state"></div>
                </div>
              </GoogleLoginButton>
            ) : (
              <LogoutButton
                type="button"
                onClick={async () => {
                  await storeLogout()
                }}
              >
                LOGOUT
              </LogoutButton>
            )}
          </Actions>
        </Inner>
      </Header>

      {/* 검색 모달 */}
      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={handleSearchModalClose}
      />
    </>
  )
}
