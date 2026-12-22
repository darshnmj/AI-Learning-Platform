// Purpose: This component allows students to take a published assessment and submit their answers.

// It will handle:
// 1. Fetching questions for the selected assessment.
// 2. Starting an assessment attempt.
// 3. Displaying MCQ questions and answer options.
// 4. Allowing students to select answers.
// 5. Saving answers through the backend.
// 6. Submitting the assessment.


import { useState } from 'react'
import MainLayout from '../../components/layout/MainLayout'
import {
    getQuestions,
    startAssessment,
    saveAnswer,
    submitAssessment,
} from './AssessmentService'

function TakeAssessment({ assessment, onBack, onComplete }) {
    const [attempt, setAttempt] = useState(null)
    const [questions, setQuestions] = useState([])
    const [selectedAnswers, setSelectedAnswers] = useState({})

    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')

    // Start the assessment
    const handleStartAssessment = async () => {
        setError('')
        setLoading(true)

        try {
            const newAttempt = await startAssessment(assessment.id)

            setAttempt(newAttempt)

            const questionData = await getQuestions(assessment.id)

            setQuestions(questionData)
        } catch (error) {
            setError(
                error.response?.data?.error ||
                'Failed to start assessment. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    // Save the selected answer
    const handleAnswerChange = async (questionId, selectedAnswer) => {
        setError('')

        setSelectedAnswers((previous) => ({
            ...previous,
            [questionId]: selectedAnswer,
        }))

        setSaving(true)

        try {
            await saveAnswer(
                attempt.id,
                questionId,
                selectedAnswer
            )
        } catch (error) {
            setError(
                'Failed to save your answer. Please select the answer again.'
            )
        } finally {
            setSaving(false)
        }
    }

    // Submit the assessment
    const handleSubmitAssessment = async () => {
        const confirmed = window.confirm(
            'Are you sure you want to submit this assessment?'
        )

        if (!confirmed) {
            return
        }

        setError('')
        setSubmitting(true)

        try {
            const submittedAttempt = await submitAssessment(attempt.id)

            onComplete(submittedAttempt.id)
        } catch (error) {
            setError(
                error.response?.data?.error ||
                'Failed to submit assessment. Please try again.'
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <MainLayout>
            <div>
                <button type="button" onClick={onBack}>
                    Back to Assessments
                </button>

                <h1>{assessment.title}</h1>

                <p>{assessment.description}</p>

                <p>Difficulty: {assessment.difficulty}</p>

                <p>
                    Time Limit:{' '}
                    {assessment.time_limit
                        ? `${assessment.time_limit} minutes`
                        : 'No time limit'}
                </p>

                <p>
                    Passing Percentage: {assessment.passing_percentage}%
                </p>

                {error && <p>{error}</p>}

                {!attempt ? (
                    <section>
                        <h2>Ready to begin?</h2>

                        <p>
                            Once you start, your assessment attempt will
                            be created.
                        </p>

                        <button
                            type="button"
                            onClick={handleStartAssessment}
                            disabled={loading}
                        >
                            {loading ? 'Starting...' : 'Start Assessment'}
                        </button>
                    </section>
                ) : (
                    <section>
                        <h2>Assessment Questions</h2>

                        {questions.length === 0 ? (
                            <p>No questions available.</p>
                        ) : (
                            <div>
                                {questions.map((question, index) => (
                                    <div key={question.id}>
                                        <h3>
                                            Question {index + 1}: {question.question_text}
                                        </h3>

                                        <p>Marks: {question.marks}</p>

                                        {question.options.map((option, optionIndex) => (
                                            <div key={optionIndex}>
                                                <label>
                                                    <input
                                                        type="radio"
                                                        name={`question-${question.id}`}
                                                        value={option}
                                                        checked={
                                                            selectedAnswers[question.id] === option
                                                        }
                                                        onChange={() =>
                                                            handleAnswerChange(
                                                                question.id,
                                                                option
                                                            )
                                                        }
                                                        disabled={saving || submitting}
                                                    />

                                                    {option}
                                                </label>
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        )}

                        {saving && <p>Saving your answer...</p>}

                        <button
                            type="button"
                            onClick={handleSubmitAssessment}
                            disabled={
                                submitting ||
                                saving ||
                                questions.length === 0
                            }
                        >
                            {submitting ? 'Submitting...' : 'Submit Assessment'}
                        </button>
                    </section>
                )}
            </div>
        </MainLayout>
    )
}

export default TakeAssessment
