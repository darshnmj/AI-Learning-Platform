// - formData: Stores all four registration fields in one state object.
// - handleChange: Updates the corresponding field whenever the user types.
// - handleSubmit: Sends the form data to Django.
// - registerUser(formData): Calls our registration API.
// - navigate('/login'): Redirects the user to Login after successful registration.


import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { registerUser } from './AuthService'

function Register() {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        first_name: '',
        last_name: '',
    })

    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const navigate = useNavigate()

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData({
            ...formData,
            [name]: value,
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')
        setLoading(true)

        try {
            await registerUser(formData)

            console.log('Registration successful')

            navigate('/login')
        } catch (error) {
            const errors = error.response?.data

            setError(
                errors
                    ? JSON.stringify(errors)
                    : 'Registration failed. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <h1>Create Account</h1>
            <p>Start your learning journey</p>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>First Name</label>
                    <input
                        type="text"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label>Last Name</label>
                    <input
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label>Email</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div>
                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                </div>

                {error && <p>{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? 'Creating Account...' : 'Register'}
                </button>
            </form>
        </div>
    )
}

export default Register
