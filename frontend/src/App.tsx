import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { PreferencesProvider } from '@/contexts/PreferencesContext'
import { useNativeBackButton } from '@/utils/native'
import Layout from '@/layouts/Layout'
import Dashboard from '@/pages/Dashboard'
import HealthPage from '@/pages/Health'
import EducationPage from '@/pages/Education'
import CommunityPage from '@/pages/Community'
import SafetyPage from '@/pages/Safety'
import EmergencyPage from '@/pages/Emergency'
import AIAssistantPage from '@/pages/AIAssistant'
import LoginPage from '@/pages/Login'
import RegisterPage from '@/pages/Register'
import ProfilePage from '@/pages/Profile'
import { PrivacyPage, SupportPage, TermsPage } from '@/pages/Legal'

export function AppRoutes() {
  useNativeBackButton()
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/health" element={<HealthPage />} />
        <Route path="/education" element={<EducationPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/safety" element={<SafetyPage />} />
        <Route path="/emergency" element={<EmergencyPage />} />
        <Route path="/ai" element={<AIAssistantPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/support" element={<SupportPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </PreferencesProvider>
  )
}

export default App
