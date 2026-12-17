// App.jsx will act as the main entry component for our frontend. It will render AppRoutes,
//  which decides which page to display based on the URL.
//  This connects our routing configuration to the main application.


import AppRoutes from './routes/AppRoutes'

function App() {
    return <AppRoutes />
}

export default App