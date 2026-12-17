// Why a separate component?

// We want logout functionality to be reusable. For example, we can place the Logout button in the Dashboard header or sidebar.

// We'll create a component that:
// 1. Gets the logout() function from AuthContext.
// 2. Clears authentication state.
// 3. Redirects the user to /login.


import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthContext from '../../context/AuthContext'

function Logout() {
    const { logout } = useContext(AuthContext)
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <button onClick={handleLogout}>
            Logout
        </button>
    )
}

export default Logout
