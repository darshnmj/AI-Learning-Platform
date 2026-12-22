// This component will display the current page title and Logout button. We'll reuse it across all application modules.
import Logout from '../../features/auth/Logout'

function Header({ title }) {
    return (
        <header>
            <h2>{title}</h2>
            <Logout />
        </header>
    )
}

export default Header
