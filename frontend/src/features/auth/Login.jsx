// overall flow :
// 1. User enters email and password – User provides their login credentials.
// 2. React state stores the values – useState keeps track of the entered credentials.
// 3. Form submission – When the user clicks Login, React handles the form submission using onSubmit.
// 4. Axios sends request to Django – Axios sends the email and password to our backend login endpoint.
// 5. Django authenticates and returns response – Django verifies the credentials and returns a response, typically containing an authentication token and user information
// There are also a few important steps after authentication:
// 6. React stores authentication data – We update AuthContext with the user and token.
// 7. Navigate to Dashboard – The user is redirected to the dashboard.
// 8. Use the token for protected API requests – Subsequent requests include the token so Django can identify the authenticated user.





import { useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthContext from '../../context/AuthContext'
import { loginUser, getUserProfile } from './AuthService'

function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const { setToken, setUser } = useContext(AuthContext)
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')
        setLoading(true)

        try {
            const data = await loginUser({ email, password })

            localStorage.setItem('accessToken', data.access)
            localStorage.setItem('refreshToken', data.refresh)

            setToken(data.access)

            const profile = await getUserProfile(data.access)

            setUser(profile)

            console.log('Login successful')

            navigate('/dashboard')

        } catch (error) {
            setError('Login failed. Please check your credentials.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <h1>Welcome Back</h1>
            <p>Login to continue learning</p>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Email</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                {error && <p>{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                </button>
            </form>
        </div>
    )
}

export default Login


// updated:
// What are we doing?
// Currently, after successful login, we store only the access token in React state.

// Now we'll save both the access token and refresh token in localStorage.