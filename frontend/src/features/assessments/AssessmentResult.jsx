// Create AssessmentResult.jsx
// Purpose: After a student submits an assessment, this component will display their result.

// It will show:
// - Total marks obtained.
// - Maximum marks.
// - Percentage.
// - Pass or fail status.
// - Each question, the student's answer, and the correct answer.
// - Explanation for each question.
// We'll use  existing getAttemptResult() API to retrieve the result from Django.


import { useState, useEffect } from 'react'
import MainLayout from '../../components/layout/MainLayout'
import { getAttemptResult } from './AssessmentService'

function AssessmentResult({ attemptId, onBack }) {
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadResult = async () => {
            try {
                const data = await getAttemptResult(attemptId)
                setResult(data)
            } catch (error) {
                setError('Failed to load assessment result.')
            } finally {
                setLoading(false)
            }
        }

        loadResult()
    }, [attemptId])

    if (loading) {
        return (
            <MainLayout>
                <p>Loading assessment result...</p>
            </MainLayout>
        )
    }

    if (error || !result) {
        return (
            <MainLayout>
                <button type="button" onClick={onBack}>
                    Back to Assessments
                </button>
                <p>{error || 'Result not found.'}</p>
            </MainLayout>
        )
    }

    return (
        <MainLayout>
            <div>
                <button type="button" onClick={onBack}>
                    Back to Assessments
                </button>

                <h1>Assessment Result</h1>

                <h2>{result.assessment_title}</h2>

                <section>
                    <h2>
                        {result.is_passed ? 'Congratulations! You Passed' : 'You Did Not Pass'}
                    </h2>

                    <p>
                        Score: {result.score} / {result.total_marks}
                    </p>

                    <p>
                        Percentage: {result.percentage}%
                    </p>

                    <p>
                        Status: {result.is_passed ? 'Passed' : 'Failed'}
                    </p>
                </section>

                <section>
                    <h2>Question-wise Results</h2>

                    {result.answers?.length === 0 ? (
                        <p>No answers found.</p>
                    ) : (
                        result.answers?.map((answer, index) => (
                            <div key={answer.id}>
                                <h3>
                                    Question {index + 1}: {answer.question_text}
                                </h3>

                                <p>
                                    Your Answer: {answer.selected_answer || 'Not answered'}
                                </p>

                                <p>
                                    Correct Answer: {answer.correct_answer}
                                </p>

                                <p>
                                    Result: {answer.is_correct ? 'Correct' : 'Incorrect'}
                                </p>

                                <p>
                                    Marks Awarded: {answer.marks_awarded}
                                </p>

                                {answer.explanation && (
                                    <p>Explanation: {answer.explanation}</p>
                                )}
                            </div>
                        ))
                    )}
                </section>
            </div>
        </MainLayout>
    )
}

export default AssessmentResult
