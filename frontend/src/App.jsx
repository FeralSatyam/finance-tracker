import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import SignUpPage from './pages/SignUp'
import LandingPage from './pages/LandingPage'
import DashboardPage from './pages/DashboardPage'
import InsightsPage from './pages/InsightsPage'
import TransactionsPage from './pages/TransactionsPage'
import SettingsPage from './pages/SettingsPage'

function App() {
  return (
    <BrowserRouter>

      <Routes>
        <Route path='/' element={<LandingPage />} />
        <Route path='/login' element={<LoginPage />} />
        <Route path='/signup' element={<SignUpPage />} />
        <Route path='/dashboard' element={<DashboardPage />}></Route>
        <Route path='/insights' element={<InsightsPage />}></Route>
        <Route path='/transactions' element={<TransactionsPage />}></Route>
        <Route path='/settings' element={<SettingsPage />}></Route>
        <Route path='*' element={<Navigate to="/" replace />} />
      </Routes>

    </BrowserRouter>
  )
}

export default App
