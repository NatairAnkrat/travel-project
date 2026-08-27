import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import { RequireAuth } from './auth/RequireAuth'
import { NavBar } from './components/NavBar'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { GroupsPage } from './pages/GroupsPage'
import { GroupDetailPage } from './pages/GroupDetailPage'
import { TripPlanningPage } from './pages/TripPlanningPage'
import { TravelStatusPage } from './pages/TravelStatusPage'
import { ProfileSettingsPage } from './pages/ProfileSettingsPage'
import { FaqPage } from './pages/FaqPage'
import { PreviewPage } from './pages/PreviewPage'
import { NotFoundPage } from './pages/NotFoundPage'

function Home() {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) return <Navigate to="/groups" replace />
  return <LandingPage />
}

function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/preview" element={<PreviewPage />} />
        <Route
          path="/groups"
          element={
            <RequireAuth>
              <GroupsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/groups/:groupId"
          element={
            <RequireAuth>
              <GroupDetailPage />
            </RequireAuth>
          }
        />
        <Route
          path="/groups/:groupId/travels/new"
          element={
            <RequireAuth>
              <TripPlanningPage />
            </RequireAuth>
          }
        />
        <Route
          path="/travels/:travelId/status/:kind/:jobId"
          element={
            <RequireAuth>
              <TravelStatusPage />
            </RequireAuth>
          }
        />
        <Route
          path="/profile/settings"
          element={
            <RequireAuth>
              <ProfileSettingsPage />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

export default App
