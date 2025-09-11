import { NavLink } from 'react-router-dom'
import { useState } from 'react'
import styled from '@emotion/styled'
import Logo from '@/common/components/Logo'
import Google from '@/common/assets/Google__G__logo.svg'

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
  transition: background-color 0.2s ease;

  &:hover {
    background: #f5f6f7;
  }

  &.active {
    background: #eef6ff;
    color: #0a69c7;
  }
`

const PrimaryButton = styled.button`
  border: 1px solid #80cff4ff;
  background: #80cff4ff;
  color: #fff;
  padding: 6px 12px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: background-color 0.2s ease;

  &:hover {
    background: #24abefff;
  }

  i {
    font-size: 14px;
  }
`

// ========================================
// Component
// ========================================
export function Navbar() {
  // 로그인 상태 (임시): 추후 전역 상태/Context/Recoil/Zustand로 교체 가능
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  return (
    <Header>
      <Inner>
        {/* Left: 로고 */}
        <Logo />

        {/* Right: 액션 영역 */}
        <Actions>
          <StyledNavLink to="/search">🔍︎</StyledNavLink>

          <StyledNavLink to="/fittingroom">Fitting</StyledNavLink>

          {isLoggedIn && <StyledNavLink to="/mypage">MyPage</StyledNavLink>}

          {!isLoggedIn ? (
            <PrimaryButton
              type="button"
              onClick={() => {
                alert('로그인 모달 오픈 예정')
                setIsLoggedIn(true) // 로그인 성공했다고 가정
              }}
            >
              <img
                src={Google}
                alt="Google Logo"
                style={{ width: 16, height: 16 }}
              />
              LOGIN
            </PrimaryButton>
          ) : (
            <PrimaryButton
              type="button"
              onClick={() => {
                alert('로그아웃 처리')
                setIsLoggedIn(false)
              }}
            >
              LOGOUT
            </PrimaryButton>
          )}
        </Actions>
      </Inner>
    </Header>
  )
}

export default Navbar
