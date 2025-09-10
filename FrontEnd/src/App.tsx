import { Routes, Route } from 'react-router-dom'
import MainPage from '@/features/main/MainPage'
import FittingRoom from '@/features/fitting/pages/FittingRoom'
import RecommendPage from '@/features/recommend/RecommendPage'
import Navbar from '@/common/components/NavBar'

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/main" element={<MainPage />} />
        <Route path="/fittingroom" element={<FittingRoom />} />
        <Route path="/recommend" element={<RecommendPage />} />
      </Routes>
    </>
  )
}

export default App
