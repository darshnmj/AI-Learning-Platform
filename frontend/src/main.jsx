
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app'
import { AuthProvider } from './context/AuthContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)


// We'll wrap App inside AuthProvider.
// This makes authentication data (user, token, etc.) available throughout the entire application, 
// including Dashboard, Login, AI Assistant, and other pages.
// Without AuthProvider
// Suppose a user logs in. We store their information in AuthContext.

// Now imagine:
// - Dashboard needs to know which user is logged in.
// - AI Assistant needs the authentication token to call Django APIs.
// - Assessments need to know whether the user is authenticated.
// - Profile needs to display the user's information.
// Without a shared Provider, passing this information manually through multiple components becomes difficult.
// With AuthProvider
// When we wrap our application like this:
// <AuthProvider>
//     <App />
// </AuthProvider>


// Every component rendered inside App can access the shared authentication data using:
// useContext(AuthContext)