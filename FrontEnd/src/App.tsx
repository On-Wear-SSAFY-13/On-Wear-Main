import { Routes, Route } from 'react-router-dom'
import MainPage from '@/features/main/pages/MainPage'
import MyPage from '@/features/mypage/pages/MyPage'
import RecommendPage from '@/features/recommend/pages/RecommendPage'
import HotItemsPage from '@/features/hotitems/pages/HotItemsPage'
import SearchResultPage from '@/features/search/pages/SearchResultPage'
import Navbar from '@/common/navbar/NavBar'
import { AuthCallback } from '@/common/auth'

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<AuthCallback />} />
        <Route path="/main" element={<MainPage />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/search" element={<SearchResultPage />} />
        <Route path="/recommend" element={<RecommendPage />} />
        <Route path="/hotitems" element={<HotItemsPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/login" element={<MainPage />} />
      </Routes>
    </>
  )
}

export default App
