// Implement Analytics.jsx
// Purpose: This page will display the user's overall learning activity and assessment performance.

// It will show:
// - Total courses, subjects, topics and notes.
// - Total assessment attempts.
// - Passed and failed attempts.
// - Average and highest percentage.
// - Five recent learning activities.
// - Five recent assessment results.



import { useState, useEffect } from 'react'
import MainLayout from '../../components/layout/MainLayout'

import {
    getLearningOverview,
    getAssessmentPerformance,
} from './AnalyticsService'

function Analytics() {
    const [learningData, setLearningData] = useState(null)
    const [assessmentData, setAssessmentData] = useState(null)

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Load both analytics reports
    useEffect(() => {
        const loadAnalytics = async () => {
            try {
                const [learning, assessment] = await Promise.all([
                    getLearningOverview(),
                    getAssessmentPerformance(),
                ])

                setLearningData(learning)
                setAssessmentData(assessment)
            } catch (error) {
                setError('Failed to load analytics data.')
            } finally {
                setLoading(false)
            }
        }

        loadAnalytics()
    }, [])

    if (loading) {
        return (
            <MainLayout>
                <p>Loading analytics...</p>
            </MainLayout>
        )
    }

    if (error) {
        return (
            <MainLayout>
                <h1>Analytics</h1>
                <p>{error}</p>
            </MainLayout>
        )
    }

    return (
        <MainLayout>
            <div>
                <h1>Analytics</h1>

                <p>
                    Overview of your learning progress and assessment performance.
                </p>

                {/* Learning Overview */}
                <section>
                    <h2>Learning Overview</h2>

                    <p>Total Courses: {learningData.total_courses}</p>

                    <p>Total Subjects: {learningData.total_subjects}</p>

                    <p>Total Topics: {learningData.total_topics}</p>

                    <p>Total Notes: {learningData.total_notes}</p>
                </section>

                {/* Assessment Performance */}
                <section>
                    <h2>Assessment Performance</h2>

                    <p>
                        Total Attempts: {assessmentData.total_attempts}
                    </p>

                    <p>
                        Passed Attempts: {assessmentData.passed_attempts}
                    </p>

                    <p>
                        Failed Attempts: {assessmentData.failed_attempts}
                    </p>

                    <p>
                        Average Percentage: {assessmentData.average_percentage}%
                    </p>

                    <p>
                        Highest Percentage: {assessmentData.highest_percentage}%
                    </p>
                </section>

                {/* Recent Learning Activity */}
                <section>
                    <h2>Recent Learning Activity</h2>

                    {learningData.recent_items.length === 0 ? (
                        <p>No recent learning activity.</p>
                    ) : (
                        <ul>
                            {learningData.recent_items.map((item) => (
                                <li key={`${item.type}-${item.id}`}>
                                    <h3>{item.title}</h3>

                                    <p>Type: {item.type}</p>

                                    <p>
                                        Created:{' '}
                                        {new Date(item.created_at).toLocaleString()}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                {/* Recent Assessment Results */}
                <section>
                    <h2>Recent Assessment Results</h2>

                    {assessmentData.recent_results.length === 0 ? (
                        <p>No assessment results yet.</p>
                    ) : (
                        <ul>
                            {assessmentData.recent_results.map((result, index) => (
                                <li key={`${result.assessment_title}-${index}`}>
                                    <h3>{result.assessment_title}</h3>

                                    <p>
                                        Score: {result.score} / {result.total_marks}
                                    </p>

                                    <p>
                                        Percentage: {result.percentage}%
                                    </p>

                                    <p>
                                        Result: {result.is_passed ? 'Passed' : 'Failed'}
                                    </p>

                                    <p>
                                        Submitted:{' '}
                                        {new Date(result.submitted_at).toLocaleString()}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </MainLayout>
    )
}

export default Analytics
