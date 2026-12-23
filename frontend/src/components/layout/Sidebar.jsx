import { NavLink } from 'react-router-dom'

function Sidebar() {
    return (
        <aside className="sidebar">
            <h2>AI Learning Platform</h2>

            <nav>
                <ul>
                    <li>
                        <NavLink to="/dashboard">Dashboard</NavLink>
                    </li>

                    <li>
                        <NavLink to="/courses">Courses</NavLink>
                    </li>

                    <li>
                        <NavLink to="/subjects">Subjects</NavLink>
                    </li>

                    <li>
                        <NavLink to="/topics">Topics</NavLink>
                    </li>

                    <li>
                        <NavLink to="/notes">Notes</NavLink>
                    </li>

                    <li>
                        <NavLink to="/documents">Documents</NavLink>
                    </li>

                    <li>
                        <NavLink to="/ai-assistant">AI Assistant</NavLink>
                    </li>

                    <li>
                        <NavLink to="/assessments">Assessments</NavLink>
                    </li>

                    <li>
                        <NavLink to="/analytics">Analytics</NavLink>
                    </li>
                </ul>
            </nav>
        </aside>
    )
}

export default Sidebar