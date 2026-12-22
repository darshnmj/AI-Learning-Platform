// Instead of keeping the Sidebar and Header inside every individual page, we'll use MainLayout to display them automatically.

// Purpose: We need to connect our Dashboard page to the two backend analytics APIs so users can see their actual learning progress and assessment performance.
// We'll use useEffect() to fetch the data when the Dashboard loads and useState() to store the results.
// An important detail: we'll use Promise.all() to send both API requests concurrently instead of waiting for one to finish before sending the other.


import { useState, useEffect } from 'react'
import MainLayout from '../../components/layout/MainLayout'
import {
    getLearningOverview,
    getAssessmentPerformance,
} from './DashboardService'

function Dashboard() {
    const [learningData, setLearningData] = useState(null)
    const [assessmentData, setAssessmentData] = useState(null)

    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [learning, assessment] = await Promise.all([
                    getLearningOverview(),
                    getAssessmentPerformance(),
                ])

                setLearningData(learning)
                setAssessmentData(assessment)

            } catch (error) {
                setError('Failed to load dashboard data.')
            } finally {
                setIsLoading(false)
            }
        }

        fetchDashboardData()
    }, [])

    return (
        <MainLayout title="Dashboard">

            <h2>Dashboard Overview</h2>

            {isLoading && <p>Loading dashboard data...</p>}

            {error && <p>{error}</p>}

            {!isLoading && !error && (
                <>
                    {/* Learning Overview */}
                    <section>
                        <h3>Learning Overview</h3>

                        <p>Total Courses: {learningData.total_courses}</p>
                        <p>Total Subjects: {learningData.total_subjects}</p>
                        <p>Total Topics: {learningData.total_topics}</p>
                        <p>Total Notes: {learningData.total_notes}</p>
                    </section>

                    {/* Assessment Performance */}
                    <section>
                        <h3>Assessment Performance</h3>

                        <p>Total Attempts: {assessmentData.total_attempts}</p>
                        <p>Passed: {assessmentData.passed_attempts}</p>
                        <p>Failed: {assessmentData.failed_attempts}</p>
                        <p>Average Percentage: {assessmentData.average_percentage ?? 0}%</p>
                        <p>Highest Percentage: {assessmentData.highest_percentage ?? 0}%</p>
                    </section>

                    {/* Recent Learning Activity */}
                    <section>
                        <h3>Recent Learning Activity</h3>

                        {learningData.recent_items.length === 0 ? (
                            <p>No recent learning activity.</p>
                        ) : (
                            learningData.recent_items.map((item) => (
                                <div key={`${item.type}-${item.id}`}>
                                    <p>{item.title}</p>
                                    <p>Type: {item.type}</p>
                                    <p>
                                        Created: {new Date(item.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                            ))
                        )}
                    </section>

                    {/* Recent Assessment Results */}
                    <section>
                        <h3>Recent Assessment Results</h3>

                        {assessmentData.recent_results.length === 0 ? (
                            <p>No assessment results available.</p>
                        ) : (
                            assessmentData.recent_results.map((result, index) => (
                                <div key={index}>
                                    <p>{result.assessment_title}</p>
                                    <p>Score: {result.score}/{result.total_marks}</p>
                                    <p>Percentage: {result.percentage}%</p>
                                    <p>
                                        Result: {result.is_passed ? 'Passed' : 'Failed'}
                                    </p>
                                </div>
                            ))
                        )}
                    </section>
                </>
            )}

        </MainLayout>
    )
}

export default Dashboard
