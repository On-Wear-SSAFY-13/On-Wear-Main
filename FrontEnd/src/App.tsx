import { Routes, Route } from 'react-router-dom'
import MainPage from '@/features/main/pages/MainPage'
import FittingRoom from '@/features/fitting/pages/FittingRoom'
import RecommendPage from '@/features/recommend/pages/RecommendPage'
import Navbar from '@/common/navbar/NavBar'
import { AuthCallback } from '@/common/auth'

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<AuthCallback />} />
        <Route path="/main" element={<MainPage />} />
        <Route path="/fittingroom" element={<FittingRoom />} />
        <Route path="/recommend" element={<RecommendPage />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/login" element={<MainPage />} />
      </Routes>
    </>
  )
}

export default App
