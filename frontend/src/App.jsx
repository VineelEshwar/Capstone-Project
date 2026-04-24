import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ProfileProvider } from './context/ProfileContext'
import SignIn from './components/auth/SignIn'
import SignUp from './components/auth/SignUp'
import ProtectedRoute from './components/auth/ProtectedRoute'
import DashboardLayout from './components/layout/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Internships from './pages/Internships'
import Applications from './pages/Applications'
import SkillInsights from './pages/SkillInsights'
import Settings from './pages/Settings'
import ProfileCompletion from './pages/ProfileCompletion'
import ProfileEntry from './pages/ProfileEntry'
import Profile from './pages/Profile'

function App() {
    return (
        <AuthProvider>
            <ProfileProvider>
                <Routes>
                    {/* Public routes */}
                    <Route path="/signin" element={<SignIn />} />
                    <Route path="/signup" element={<SignUp />} />

                    {/* Protected routes */}
                    <Route element={<ProtectedRoute />}>
                        {/* Profile Entry - Choose AI or Manual */}
                        <Route path="/profile-entry" element={<ProfileEntry />} />

                        {/* Profile Completion - Full Page */}
                        <Route path="/profile-completion" element={<ProfileCompletion />} />

                        <Route element={<DashboardLayout />}>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/profile" element={<Profile />} />
                            <Route path="/internships" element={<Internships />} />
                            <Route path="/applications" element={<Applications />} />
                            <Route path="/skills" element={<SkillInsights />} />
                            <Route path="/settings" element={<Settings />} />
                        </Route>
                    </Route>

                    {/* Redirect unknown routes */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </ProfileProvider>
        </AuthProvider>
    )
}

export default App
