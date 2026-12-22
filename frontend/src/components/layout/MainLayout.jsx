// We don't want to write the Sidebar and Header separately on every page. MainLayout.jsx will combine them into one reusable layout.
import Sidebar from './Sidebar'
import Header from './Header'

function MainLayout({ title, children }) {
    return (
        <div className="main-layout">
            <Sidebar />

            <div className="main-content">
                <Header title={title} />

                <main>
                    {children}
                </main>
            </div>
        </div>
    )
}

export default MainLayout
