// The AuthContext file is created to manage and share authentication-related data across our React application.
//  First, we use the built-in createContext() function to create a context object called AuthContext.
//  Then, we create our own AuthProvider function, where we use the built-in useState() hook to store the logged-in user's information and 
// authentication token. We also use children, which represents all the components placed inside the AuthProvider.
//  In the return statement, we use AuthContext.Provider with its value prop to share an object containing user, setUser, token, and setToken with all the child components. This means those components can access the authentication data and also update it whenever needed. Finally, we use the built-in useContext(AuthContext) hook inside other components to access the shared values. In simple words, the Provider shares the data, and useContext() allows other components to access that data without passing it manually through multiple components.


import { createContext, useState, useEffect } from 'react'
import { getUserProfile } from '../features/auth/AuthService'

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)

    const [token, setToken] = useState(() => {
        return localStorage.getItem('accessToken')
    })

    const [isLoading, setIsLoading] = useState(
        () => Boolean(localStorage.getItem('accessToken'))
    )

    useEffect(() => {
        if (!token) {
            setIsLoading(false)
            return
        }

        let active = true

        const restoreUser = async () => {
            try {
                const profile = await getUserProfile(token)

                if (active) {
                    setUser(profile)
                }
            } catch (error) {
                localStorage.removeItem('accessToken')
                localStorage.removeItem('refreshToken')

                if (active) {
                    setToken(null)
                    setUser(null)
                }
            } finally {
                if (active) {
                    setIsLoading(false)
                }
            }
        }

        restoreUser()

        return () => {
            active = false
        }
    }, [token])

    const logout = () => {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')

        setUser(null)
        setToken(null)
    }

    return (
        <AuthContext.Provider value={{
            user,
            setUser,
            token,
            setToken,
            isLoading,
            logout,
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthContext



// Currently, AuthContext stores our shared authentication information:
// - user – logged-in user's profile.
// - token – access token.
// - setUser – updates user information.
// - setToken – updates the access token.
// Instead of clearing these values separately in different components, we'll create one reusable logout() function.

// When called, this function:
// 1. Clears the user's profile.
// 2. Clears the access token.
// 3. Updates the shared authentication state.
// Since ProtectedRoute checks whether a token exists, clearing it automatically prevents access to protected pages.

/*
What are we doing?
We're making our authentication context remember the user's login even after refreshing the browser.
Why do we need it?
Currently, our token is stored only in React state (RAM). When the browser refreshes, React state resets and the user gets logged out.

By using localStorage, we can retain the access token and restore the user's authentication.

1. Restoring the token
useState(() => localStorage.getItem('accessToken'))


Reads the previously saved access token when React initializes the context.

2. Loading state
const [isLoading, setIsLoading] = useState(
    () => Boolean(localStorage.getItem('accessToken'))
)


Tells the application whether it needs to wait while checking the saved token and fetching the profile.

3. useEffect()

Runs when the token changes.
- If a token exists, it calls getUserProfile(token).
- If successful, it restores the user's profile.
- If unsuccessful, it clears invalid authentication data.
4. active variable

Prevents an old asynchronous request from updating React state after the effect has been cleaned up.

5. logout()

Removes both tokens from localStorage and clears the user and token from React state.

this  now handles:
- Reads the saved access token.
- Fetches the user's profile when a token exists.
- Tracks whether authentication is still loading.
- Clears authentication data during logout.
*/