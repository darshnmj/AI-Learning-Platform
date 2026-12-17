// ProtectedRoute acts like a security gate:
// - Token exists: It allows the children (requested page) to render.
// - No token: It redirects the user to /login.



import { useContext } from 'react'
import { Navigate } from 'react-router-dom'
import AuthContext from '../context/AuthContext'

function ProtectedRoute({ children }) {
    const { token, isLoading } = useContext(AuthContext)

    if (isLoading) {
        return <h2>Loading...</h2>
    }

    if (!token) {
        return <Navigate to="/login" replace />
    }

    return children
}

export default ProtectedRoute



/*updated:
What are we doing?
We're updating our protected route to understand the new isLoading state from AuthContext.
Why do we need it?
Imagine this situation:
1. User logs in successfully.
2. Access token is saved in localStorage.
3. User refreshes the browser.
4. React restores the token.
5. The profile API request is still running.
During step 5, user is still null.

We don't want to redirect the user to Login before checking whether their saved token is valid.

So we'll make ProtectedRoute wait until authentication restoration finishes.

When the browser refreshes:
1. We retrieve the saved token.
2. useEffect asynchronously calls the profile API to validate it.
3. While the API request is running, isLoading remains true.
4. ProtectedRoute displays Loading... instead of redirecting.
5. Once the API responds:
   - Valid token → Allow Dashboard access.
   - Invalid token → Redirect to Login.*/