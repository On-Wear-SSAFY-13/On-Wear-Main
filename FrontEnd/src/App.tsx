import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MainPage from '@/features/main/MainPage'
import GlobalStyles from '@/styles/GlobalStyles'
import FittingRoom from '@/features/fitting/pages/FittingRoom'
import RecommendPage from '@/features/recommend/RecommendPage'

function App() {
  return (
    <>
      <GlobalStyles />
      <BrowserRouter>
        <Routes>
          <Route path="/main" element={<MainPage />} />
          <Route path="/fittingroom" element={<FittingRoom />} />
          <Route path="/recommend" element={<RecommendPage />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
