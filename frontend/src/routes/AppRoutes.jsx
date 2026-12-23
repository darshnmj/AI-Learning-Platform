import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Login from '../features/auth/Login'
import Register from '../features/auth/Register'
import Dashboard from '../features/dashboard/Dashboard'
import Courses from '../features/learning/courses/Courses'
import Subjects from '../features/learning/subjects/Subjects'
import Topics from '../features/learning/topics/Topics'
import Notes from '../features/learning/notes/Notes'
import Documents from '../features/documents/Document'
import AIAssistant from '../features/ai-assistant/AIAssistant'
import Assessments from '../features/assessments/Assessments'
import Analytics from '../features/analytics/Analytics'

import ProtectedRoute from './ProtectedRoute'

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<h1>Home Page</h1>} />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/courses"
                    element={
                        <ProtectedRoute>
                            <Courses />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/subjects"
                    element={
                        <ProtectedRoute>
                            <Subjects />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/topics"
                    element={
                        <ProtectedRoute>
                            <Topics />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/notes"
                    element={
                        <ProtectedRoute>
                            <Notes />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/documents"
                    element={
                        <ProtectedRoute>
                            <Documents />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/ai-assistant"
                    element={
                        <ProtectedRoute>
                            <AIAssistant />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/assessments"
                    element={
                        <ProtectedRoute>
                            <Assessments />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/analytics"
                    element={
                        <ProtectedRoute>
                            <Analytics />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes