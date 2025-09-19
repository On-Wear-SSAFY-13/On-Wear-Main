/** @jsxImportSource @emotion/react */
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/common/auth/stores/authStore'
import { useToastStore } from '@/common/stores/toastStore'

interface ProtectedRouteProps {
  children: React.ReactNode
  redirectTo?: string
}

/**
 * 인증이 필요한 라우트를 보호하는 컴포넌트
 * 로그인하지 않은 사용자는 즉시 리다이렉트하고 토스트 메시지를 표시합니다
 */
export default function ProtectedRoute({
  children,
  redirectTo = '/main',
}: ProtectedRouteProps) {
  const navigate = useNavigate()
  const { isLoggedIn } = useAuthStore()
  const { showToast } = useToastStore()

  useEffect(() => {
    if (!isLoggedIn) {
      // 즉시 리다이렉트
      navigate(redirectTo, { replace: true })

      // 리다이렉트 후 토스트 메시지 표시
      setTimeout(() => {
        showToast('로그인이 필요한 서비스입니다.')
      }, 300) // 지연을 늘려서 리다이렉트가 완전히 완료된 후 토스트 표시
    }
  }, [isLoggedIn, navigate, redirectTo, showToast])

  // 로그인된 경우에만 자식 컴포넌트를 렌더링
  if (!isLoggedIn) {
    return null
  }

  return <>{children}</>
}
