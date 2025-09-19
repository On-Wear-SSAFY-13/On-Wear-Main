import { Routes, Route } from 'react-router-dom'
import MainLayout from '@/common/layouts/MainLayout'
import MainPage from '@/features/main/pages/MainPage'
import MyPage from '@/features/mypage/pages/MyPage'
import RecommendPage from '@/features/recommend/pages/RecommendPage'
import HotItemsPage from '@/features/hotitems/pages/HotItemsPage'
import SearchResultPage from '@/features/search/pages/SearchResultPage'
import { AuthCallback } from '@/common/auth'
import { ProtectedRoute, NeedLoginToast } from '@/common/components'
import { useToastStore } from '@/common/stores/toastStore'

function App() {
  const { show, message, hideToast } = useToastStore()

  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<MainPage />} />
          <Route path="/main" element={<MainPage />} />
          <Route
            path="/mypage"
            element={
              <ProtectedRoute>
                <MyPage />
              </ProtectedRoute>
            }
          />
          <Route path="/search" element={<SearchResultPage />} />
          <Route path="/recommend" element={<RecommendPage />} />
          <Route path="/hotitems" element={<HotItemsPage />} />
          <Route path="/login" element={<MainPage />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
        </Route>
      </Routes>

      {/* 전역 토스트 메시지 */}
      <NeedLoginToast show={show} onClose={hideToast} message={message} />
    </>
  )
}

export default App
