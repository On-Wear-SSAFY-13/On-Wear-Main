/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useNavigate, useLocation } from 'react-router-dom'
import Logo from '@/common/navbar/Logo'
import Google from '@/common/assets/Google__G__logo.svg'
import { useAuthStore, startGoogleLogin } from '@/common/auth'
import { useToastStore } from '@/common/stores/toastStore'
import { Search, Crown, Target, Shirt, Camera } from 'lucide-react'

interface MainMenuProps {
  onSearchClick: () => void
}

export default function MainMenu({ onSearchClick }: MainMenuProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isLoggedIn, logout: storeLogout } = useAuthStore()
  const { showToast } = useToastStore()

  const isActive = (path: string) => {
    const currentPath = location.pathname.toLowerCase()
    const checkPath = path.toLowerCase()
    return (
      currentPath.startsWith(checkPath) ||
      (checkPath === '/hotitems' && currentPath === '/')
    )
  }

  return (
    <nav css={containerStyle}>
      <div css={logoContainerStyle}>
        <Logo />
      </div>

      <div css={menuItemsStyle}>
        <button
          css={[menuItemStyle, isActive('/mypage') && activeMenuItemStyle]}
          onClick={() =>
            isLoggedIn ? navigate('/mypage') : showToast('로그인이 필요합니다.')
          }
        >
          <Shirt />
          Fitting
          {/* <span css={descriptionStyle}>
            {isLoggedIn
              ? '내 마네킹, 찜, 코디를 관리하고 시도해봐요'
              : '로그인하여 마이페이지를 이용해보세요'}
          </span> */}
        </button>
        <button
          css={[menuItemStyle, isActive('/recommend') && activeMenuItemStyle]}
          onClick={() => navigate('/recommend')}
        >
          <Target />
          Recommend
          {/* <span css={descriptionStyle}>
            취향 기반 맞춤 추천 아이템을 만나보세요
          </span> */}
        </button>
        <button
          css={[
            menuItemStyle,
            isActive('/image-search') && activeMenuItemStyle,
          ]}
          onClick={() => navigate('/image-search')}
        >
          <Camera />
          Image Search
        </button>

        <button
          css={[menuItemStyle, isActive('/hotitems') && activeMenuItemStyle]}
          onClick={() => navigate('/HotItems')}
        >
          <Crown />
          Hot
          {/* <span css={descriptionStyle}>
            요즘 가장 인기 있는 카테고리별 아이템을 확인해요
          </span> */}
        </button>

        <button
          css={[
            menuItemStyle,
            location.pathname === '/search' && activeMenuItemStyle,
          ]}
          onClick={onSearchClick}
        >
          <Search />
        </button>
      </div>

      <div css={authContainerStyle}>
        {!isLoggedIn ? (
          <button css={googleButtonStyle} onClick={startGoogleLogin}>
            <img src={Google} alt="Google Logo" css={googleLogoStyle} />
            Sign in with Google
          </button>
        ) : (
          <button css={logoutButtonStyle} onClick={storeLogout}>
            Logout
          </button>
        )}
      </div>
    </nav>
  )
}

const containerStyle = css`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  height: 100%;
`

const logoContainerStyle = css`
  padding: 16px;
  margin-left: -16px;
  margin-bottom: 32px;
`

const menuItemsStyle = css`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 32px;
`

const menuItemStyle = css`
  width: 100%;
  text-align: left;
  padding: 16px;
  background: none;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  gap: 4px;
  position: relative;

  &:hover {
    background: linear-gradient(135deg, #274bc9 0%, #3b82f6 50%, #93c5fd 100%);
    color: white;
    box-shadow: 0 2px 8px rgba(7, 43, 237, 0.2);

    span {
      color: rgba(255, 255, 255, 0.8);
    }
  }
`

const activeMenuItemStyle = css`
  background: linear-gradient(135deg, #274bc9 0%, #3b82f6 50%, #93c5fd 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(7, 43, 237, 0.2);

  span {
    color: rgba(255, 255, 255, 0.8);
  }

  &:hover {
    transform: translateX(8px) scale(1.02);
  }
`

const authContainerStyle = css`
  margin-top: auto;
  padding: 16px 0;
  border-top: 1px solid #eee;
`

const googleButtonStyle = css`
  width: 100%;
  text-align: left;
  padding: 16px;
  background: none;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  position: relative;

  &:hover {
    background: linear-gradient(90deg, #3b82f6 0%, #34d399 100%);
    transform: translateX(8px);
    color: white;
    box-shadow: 0 2px 8px rgba(7, 43, 237, 0.2);

    span {
      color: rgba(255, 255, 255, 0.8);
    }
  }
`

const googleLogoStyle = css`
  width: 18px;
  height: 18px;
`

const logoutButtonStyle = css`
  width: 100%;
  text-align: left;
  padding: 16px;
  background: none;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  position: relative;

  &:hover {
    background: linear-gradient(135deg, #fb7185 0%, #fbbf24 100%);
    transform: translateX(8px);
    color: white;
    box-shadow: 0 2px 8px rgba(7, 43, 237, 0.2);

    span {
      color: rgba(255, 255, 255, 0.8);
    }
  }
`
