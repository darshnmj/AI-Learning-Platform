import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from '../features/auth/Login'
import ProtectedRoute from './ProtectedRoute'
import Register from '../features/auth/Register'
import Dashboard from '../features/dashboard/Dashboard'

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<h1>Home Page</h1>} />
                <Route path="/login" element={<Login/>} />
                <Route path="/register" element={<Register/>} />
                <Route 
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard/>
                        </ProtectedRoute>
                    } />
            </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes


// - BrowserRouter – enables navigation using browser URLs.
// - Routes – holds all the routes in our application.
// - Route – connects a URL path to the component displayed on that URL.
// - element – defines what should appear when that URL is visited.