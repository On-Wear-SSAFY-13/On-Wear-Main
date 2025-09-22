import { Routes, Route } from 'react-router-dom'
import MainLayout from '@/common/layouts/MainLayout'
import MainPage from '@/features/main/pages/MainPage'
import MyPage from '@/features/mypage/pages/MyPage'
import RecommendPage from '@/features/recommend/pages/RecommendPage'
import HotItemsPage from '@/features/hotitems/pages/HotItemsPage'
import SearchResultPage from '@/features/search/pages/SearchResultPage'
import ImageSearchPage from '@/features/imagesearch/pages/ImageSearchPage'
import { AuthCallback } from '@/common/auth'

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<MainPage />} />
        <Route path="/main" element={<MainPage />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/search" element={<SearchResultPage />} />
        <Route path="/image-search" element={<ImageSearchPage />} />
        <Route path="/recommend" element={<RecommendPage />} />
        <Route path="/hotitems" element={<HotItemsPage />} />
        <Route path="/login" element={<MainPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
      </Route>
    </Routes>
  )
}

export default App
