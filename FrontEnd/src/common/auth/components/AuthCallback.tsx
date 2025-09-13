import { useEffect } from 'react'
import { useAuthStore } from '@/common/auth/stores/authStore'

// ========================================
// 인증 콜백 처리 컴포넌트
// ========================================
export default function AuthCallback() {
  const { setAuthFromRedirect } = useAuthStore()

  useEffect(() => {
    // 현재 URL에서 인증 정보 파싱
    const currentUrl = window.location.href
    const success = setAuthFromRedirect(currentUrl)

    if (success) {
      // 로그인 성공 시 메인 페이지로 리다이렉트
      window.location.href = '/main'
    } else {
      // 로그인 실패 시 에러 처리
      console.error('로그인 처리 중 오류가 발생했습니다.')
      // 에러 페이지로 리다이렉트하거나 사용자에게 알림
      window.location.href = '/main'
    }
  }, [setAuthFromRedirect])

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
      }}
    >
      로그인 처리 중...
    </div>
  )
}
