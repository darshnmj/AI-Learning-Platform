// Purpose: This component lets students view their previous assessment attempts.

// It will display:
// - Assessment name.
// - Score and percentage.
// - Pass/fail status.
// - Attempt date.
// - A button to view the result of a submitted attempt.
// We'll use  existing getAttemptHistory() API.


import { useState, useEffect } from 'react'
import MainLayout from '../../components/layout/MainLayout'
import { getAttemptHistory } from './AssessmentService'

function AssessmentHistory({ onViewResult, onBack }) {
    const [attempts, setAttempts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadHistory = async () => {
            try {
                const data = await getAttemptHistory()
                setAttempts(data)
            } catch (error) {
                setError('Failed to load assessment history.')
            } finally {
                setLoading(false)
            }
        }

        loadHistory()
    }, [])

    return (
        <MainLayout>
            <div>
                <button type="button" onClick={onBack}>
                    Back to Assessments
                </button>

                <h1>Assessment History</h1>

                {loading ? (
                    <p>Loading assessment history...</p>
                ) : error ? (
                    <p>{error}</p>
                ) : attempts.length === 0 ? (
                    <p>You haven't attempted any assessments yet.</p>
                ) : (
                    <div>
                        {attempts.map((attempt) => (
                            <div key={attempt.id}>
                                <h3>
                                    {attempt.assessment_title ||
                                        `Assessment #${attempt.assessment}`}
                                </h3>

                                <p>
                                    Status: {attempt.status}
                                </p>

                                {attempt.status === 'submitted' && (
                                    <>
                                        <p>
                                            Score: {attempt.score} / {attempt.total_marks}
                                        </p>

                                        <p>
                                            Percentage: {attempt.percentage}%
                                        </p>

                                        <p>
                                            Result: {attempt.is_passed ? 'Passed' : 'Failed'}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => onViewResult(attempt.id)}
                                        >
                                            View Result
                                        </button>
                                    </>
                                )}

                                <p>
                                    Attempted on:{' '}
                                    {new Date(attempt.started_at).toLocaleString()}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </MainLayout>
    )
}

export default AssessmentHistory
