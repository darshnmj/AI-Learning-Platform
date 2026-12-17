


import axios from 'axios'

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/',
    headers: {
        'Content-Type': 'application/json',
    },
})

// Track refresh status
let isRefreshing = false

// Store requests waiting for a new access token
let failedQueue = []

// Process waiting requests
const processQueue = (error, token = null) => {
    failedQueue.forEach((request) => {
        if (error) {
            request.reject(error)
        } else {
            request.resolve(token)
        }
    })

    failedQueue = []
}

// 1. Request Interceptor
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken')

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

// 2. Response Interceptor
api.interceptors.response.use(
    (response) => {
        return response
    },
    async (error) => {
        const originalRequest = error.config

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !originalRequest.url?.includes('accounts/token/')
        ) {
            originalRequest._retry = true

            // If refresh is already happening, wait for it
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject })
                }).then((token) => {
                    originalRequest.headers.Authorization =
                        `Bearer ${token}`

                    return api(originalRequest)
                })
            }

            const refreshToken = localStorage.getItem('refreshToken')

            if (!refreshToken) {
                localStorage.removeItem('accessToken')
                localStorage.removeItem('refreshToken')
                window.location.href = '/login'

                return Promise.reject(error)
            }

            isRefreshing = true

            try {
                const response = await axios.post(
                    `${api.defaults.baseURL}accounts/token/refresh/`,
                    {
                        refresh: refreshToken,
                    }
                )

                const newAccessToken = response.data.access

                localStorage.setItem('accessToken', newAccessToken)

                // Release waiting requests
                processQueue(null, newAccessToken)

                originalRequest.headers.Authorization =
                    `Bearer ${newAccessToken}`

                return api(originalRequest)

            } catch (refreshError) {
                processQueue(refreshError, null)

                localStorage.removeItem('accessToken')
                localStorage.removeItem('refreshToken')

                window.location.href = '/login'

                return Promise.reject(refreshError)

            } finally {
                isRefreshing = false
            }
        }

        return Promise.reject(error)
    }
)

export default api

// updated:
// # **Axios Response Interceptor – Notes**

// ## **1. Purpose**

// The response interceptor is used to handle API responses and errors automatically.

// Its main purpose is to:

// - Detect expired access tokens.
// - Generate a new access token using the refresh token.
// - Retry the original failed API request.
// - Redirect the user to login if the refresh token is invalid or expired.

// ## **2. Main concepts**

// **1.&#x20;**`use()`**&#x20;method**

// - Built-in Axios method.
// - Registers interceptor functions.
// - First function handles successful responses.
// - Second function handles failed responses.

// **2. Response**

// - Automatically provided by Axios.
// - Contains the response received from Django.
// - We return it so the calling component can use the response data.

// **3. Error**

// - Automatically provided by Axios when an API request fails.
// - Contains information about the failed request and its response.

// **4.&#x20;**`error.config`

// - Contains the configuration of the original failed request.
// - Includes URL, method, headers and other request details.
// - We store it because we need to retry the same request later.

// **5. Optional chaining (**`?.`**)**

// - JavaScript feature.
// - Safely accesses a property or method.
// - If the value before `?.` is null or undefined, it returns undefined instead of throwing an error.

// **6.&#x20;**`_retry`

// - A custom property created by us, not a built-in property.
// - Used to identify whether a request has already been retried.
// - Prevents repeated retries and unwanted loops.
// - The underscore is just a naming convention.

// **7.&#x20;**`includes()`

// - Built-in JavaScript string method.
// - Checks whether a particular text exists inside a string.
// - Used to check whether the original request URL contains `accounts/token/`.

// **8. Purpose of the URL condition**

// - We don't want to refresh the token if the failed request is already related to a token endpoint.
// - This prevents unnecessary repeated refresh attempts.

// **9.&#x20;**`Promise`

// - A built-in JavaScript object.
// - Represents the future result of an asynchronous operation.
// - Has three states: Pending, Fulfilled and Rejected.

// **10.&#x20;**`Promise.reject(error)`

// - Returns a rejected Promise containing the error.
// - Passes the error back to the code that originally called the API.
// - The calling component can handle it using its own try-catch block.

// **11.&#x20;**`async/await`

// - JavaScript features used to handle asynchronous operations.
// - `await` waits for an asynchronous operation to finish before continuing.

// **12. Refresh token**

// \- Used to request a new access token when the old access token expires.

// **13.&#x20;**`axios.post()`

// - Built-in Axios method used to send a POST request.
// - We use plain Axios for refreshing to avoid triggering the same interceptors again.

// **14.&#x20;**`localStorage`

// - Browser storage used to store tokens.
// - `getItem()` retrieves stored values.
// - `setItem()` stores or updates values.
// - `removeItem()` removes stored values.

// **15.&#x20;**`refreshError`

// - Error received when the refresh-token API request fails.
// - Different from the original API request error.

// **16. Retrying the original request**

// - After receiving a new access token, we update the original request's Authorization header.
// - We send the same request again using the new access token.

// ## **3. Simple flow**

// 1. React sends an API request.
// 2. Backend returns 401 because the access token has expired.
// 3. Response interceptor detects the error.
// 4. Checks whether the request can be retried.
// 5. Gets the refresh token from localStorage.
// 6. Sends the refresh token to Django.
// 7. Receives a new access token.
// 8. Saves the new access token in localStorage.
// 9. Updates the original request with the new access token.
// 10. Retries the original API request.

// **If refreshing fails:**

// - Removes both tokens.
// - Redirects the user to the login page.
// - Passes the error back to the calling component.

// ## **4. Final understanding**

// - **Request Interceptor:** Attaches the access token before sending an API request.
// - **Response Interceptor:** Handles the response and automatically manages expired access tokens.

// **Main purpose:** The user can continue using the application without logging in again every time their access token expires.


// When logged in user Refresh the Dashboard page With the invalid_access_token
// 1. Send the invalid access token to Django.
// 2. Receive a 401 response.
// 3. Automatically send the refresh token to Django.
// 4. Receive a new access token.
// 5. Retry the original profile request.
// 6. Successfully load the Dashboard.


// Updated2:Handling Multiple API Requests During Token Refresh
// Let's take five API requests and see exactly what happens, step by step.
// ### **Step 1: All five requests are sent**
// The Dashboard sends five API requests almost simultaneously.
// - Request 1: Profile
// - Request 2: Courses
// - Request 3: Subjects
// - Request 4: Notes
// - Request 5: Analytics
// All five use the expired access token.

// ### **Step 2: All five receive 401**
// Django rejects all five requests because the access token has expired.
// Each failed request enters our Axios response interceptor.

// ### **Step 3: Request 1 starts refreshing**
// Request 1 checks:
// ```javascript
// if (isRefreshing)
// ```
// Currently, `isRefreshing = false`.
// So it skips the waiting condition and continues.
// Then:
// ```javascript
// isRefreshing = true
// ```
// Request 1 starts sending the refresh token to Django.
// ### **Step 4: Requests 2–5 enter the queue**
// While Request 1 is waiting for Django's refresh response, Requests 2–5 enter the interceptor.
// Each checks:
// ```javascript
// if (isRefreshing)
// ```
// Now it is `true`.
// So each request executes:
// ```javascript
// return new Promise((resolve, reject) => {
//     failedQueue.push({ resolve, reject })
// })
// ```
// What happens individually?
// 1. Request 2 creates a pending Promise and stores its `resolve` and `reject` functions.
// 2. Request 3 creates another pending Promise and stores its functions.
// 3. Request 4 does the same.
// 4. Request 5 does the same.
// **Important:** These four requests don't wait one after another. They all enter the queue independently as their responses are processed.
// The queue now contains four waiting entries.
// ### **Step 5: Django returns a new access token**
// Request 1 receives the new token.
// It executes:
// ```javascript
// processQueue(null, newAccessToken)
// ```
// ### **Step 6: `processQueue()` releases all four requests**
// Inside `processQueue()`:
// ```javascript
// failedQueue.forEach((request) => {
//     if (error) {
//         request.reject(error)
//     } else {
//         request.resolve(token)
//     }
// })
// ```
// Because there is no error, `resolve(token)` runs for each of the four queue entries.
// That means:
// - Request 2 receives the new token.
// - Request 3 receives the new token.
// - Request 4 receives the new token.
// - Request 5 receives the new token.
// These are released one by one by `forEach()`, without waiting for the previous request to finish retrying.
// ### **Step 7: Each waiting request executes `.then()`**
// Remember, every waiting request created this Promise:
// ```javascript
// new Promise((resolve, reject) => {
//     failedQueue.push({ resolve, reject })
// }).then((token) => {
//     originalRequest.headers.Authorization =
//         `Bearer ${token}`

//     return api(originalRequest)
// })
// ```
// When `processQueue()` calls `resolve(token)`, that particular Promise becomes fulfilled.
// **That automatically triggers its own `.then()` callback.**
// So:
// 1. Request 2's `.then()` receives the new token and retries the Courses API request.
// 2. Request 3's `.then()` receives the token and retries the Subjects API request.
// 3. Request 4's `.then()` receives the token and retries the Notes API request.
// 4. Request 5's `.then()` receives the token and retries the Analytics API request.
// These retries can happen independently; they don't have to wait for each other.
// ### **Step 8: Request 1 also retries**
// Remember, Request 1 was the request that originally started refreshing.
// It doesn't use the queue. It directly executes:
// ```javascript
// originalRequest.headers.Authorization =
//     `Bearer ${newAccessToken}`
// return api(originalRequest)
// ```
// So it retries the Profile API request.
// ### **Step 9: Cleanup**
// After processing the queue:
// ```javascript
// failedQueue = []
// ```
// The queue is emptied.
// Then the refresh operation finishes:
// ```javascript
// finally {
//     isRefreshing = false
// }
// ``
// **The main distinction:** Request 1 refreshes the token. Requests 2–5 wait for Request 1's result. Once the token is ready, all four waiting requests are released and retry their own original API calls.