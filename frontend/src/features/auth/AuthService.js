
import api from '../../services/api'

export const loginUser = async (credentials) => {
    const response = await api.post('accounts/token/', credentials)

    return response.data
}

// - api: Our Axios instance from services/api.js.
// - loginUser: Function responsible for logging in a user.
// - credentials: Object containing the email and password.
// - api.post(): Sends a POST request to Django.
// - response.data: Returns the JWT tokens received from Django.
// We can reuse this service later for other authentication operations.

export const getUserProfile = async (token) => {
    const response = await api.get('accounts/profile/', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    })

    return response.data
}

// - getUserProfile(token) makes a GET request to the profile endpoint.
// - Authorization: Bearer ${token} sends the JWT access token.
// - Django uses that token to identify the authenticated user.
// - response.data gives us the profile information.

export const registerUser = async (userData) => {
    const response = await api.post('accounts/register/', userData)

    return response.data
}

// What does registerUser() do?
// - Accepts registration details.
// - Sends them to Django using Axios.
// - Django validates and creates the user.
// - Returns the newly registered user's information.



export const refreshAccessToken = async (refresh) => {
    const response = await api.post('accounts/token/refresh/', {
        refresh,
    })

    return response.data
}

// Automatic access-token refresh
// Purpose: Automatically obtain a new access token when the current one expires.
// Why do we need it?
// Currently, when the access token expires, the profile API fails and the user gets logged out—even though we have a valid refresh token.
// We want to use that refresh token to obtain a new access token, so the user doesn't need to log in again.
// We'll implement this using the existing Django SimpleJWT refresh endpoint. No new package is needed.
// First, we'll add a refresh-token function to AuthService.js. This will give our frontend a way to request a new access token.