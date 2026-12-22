
// Currently, your Delete button checks assessment.is_owner. However, your backend doesn't return an is_owner field. It returns assessment.user, which contains the creator's ID.
// We'll use your AuthContext to compare that ID with the logged-in user's ID.
// Why is this needed?
// - If the assessment belongs to the logged-in user, show the Delete button.
// - If it belongs to another user, hide the Delete button.
// - This prevents students from seeing creator-only actions.

// Connect ManageQuestions.jsx to Assessments.jsx
// Purpose: When a creator clicks Manage Questions on their assessment, we'll display the question-management component for that particular assessment.

// Assessment publishing
// Before moving to the student workflow, we need to let creators publish and unpublish their assessments.
// backend already supports this through updateAssessment().


// add:
// 1. Take Assessment for published assessments belonging to other users.
// 2. Assessment History to view previous attempts.
// 3. Assessment Result after submitting an attempt.
// 4. Navigation between these views.


import { useState, useEffect, useContext } from 'react'
import MainLayout from '../../components/layout/MainLayout'
import AuthContext from '../../context/AuthContext'

import {
    getAssessments,
    createAssessment,
    updateAssessment,
    deleteAssessment,
} from './AssessmentService'

import ManageQuestions from './ManageQuestions'
import TakeAssessment from './TakeAssessment'
import AssessmentResult from './AssessmentResult'
import AssessmentHistory from './AssessmentHistory'

function Assessments() {
    const { user } = useContext(AuthContext)

    const [assessments, setAssessments] = useState([])
    const [selectedAssessment, setSelectedAssessment] = useState(null)
    const [selectedAttemptId, setSelectedAttemptId] = useState(null)
    const [showHistory, setShowHistory] = useState(false)

    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [difficulty, setDifficulty] = useState('medium')
    const [timeLimit, setTimeLimit] = useState('')
    const [passingPercentage, setPassingPercentage] = useState(40)
    const [maxAttempts, setMaxAttempts] = useState('')

    const [loading, setLoading] = useState(true)
    const [creating, setCreating] = useState(false)
    const [error, setError] = useState('')

    // Load assessments
    const loadAssessments = async () => {
        try {
            const data = await getAssessments()
            setAssessments(data)
        } catch (error) {
            setError('Failed to load assessments.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadAssessments()
    }, [])

    // Create a new assessment
    const handleCreateAssessment = async (event) => {
        event.preventDefault()
        setError('')
        setCreating(true)

        const assessmentData = {
            title,
            description,
            difficulty,
            passing_percentage: Number(passingPercentage),
            time_limit: timeLimit ? Number(timeLimit) : null,
            max_attempts: maxAttempts ? Number(maxAttempts) : null,
        }

        try {
            const newAssessment = await createAssessment(assessmentData)

            setAssessments((previous) => [
                newAssessment,
                ...previous,
            ])

            setTitle('')
            setDescription('')
            setDifficulty('medium')
            setTimeLimit('')
            setPassingPercentage(40)
            setMaxAttempts('')
        } catch (error) {
            setError('Failed to create assessment. Please check your details.')
        } finally {
            setCreating(false)
        }
    }

    // Publish or unpublish an assessment
    const handleTogglePublish = async (assessment) => {
        setError('')

        try {
            const updatedAssessment = await updateAssessment(
                assessment.id,
                {
                    is_published: !assessment.is_published,
                }
            )

            setAssessments((previous) =>
                previous.map((item) =>
                    item.id === assessment.id
                        ? updatedAssessment
                        : item
                )
            )
        } catch (error) {
            setError('Failed to update assessment publishing status.')
        }
    }

    // Delete an assessment
    const handleDeleteAssessment = async (assessmentId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this assessment?'
        )

        if (!confirmed) {
            return
        }

        setError('')

        try {
            await deleteAssessment(assessmentId)

            setAssessments((previous) =>
                previous.filter(
                    (assessment) => assessment.id !== assessmentId
                )
            )
        } catch (error) {
            setError('Failed to delete assessment.')
        }
    }

    // Open question management
    if (selectedAssessment?.mode === 'manage') {
        return (
            <ManageQuestions
                assessment={selectedAssessment}
                onBack={() => setSelectedAssessment(null)}
            />
        )
    }

    // Open an assessment for a student
    if (selectedAssessment?.mode === 'take') {
        return (
            <TakeAssessment
                assessment={selectedAssessment}
                onBack={() => setSelectedAssessment(null)}
                onComplete={(attemptId) => {
                    setSelectedAssessment(null)
                    setSelectedAttemptId(attemptId)
                }}
            />
        )
    }

    // Display submitted assessment result
    if (selectedAttemptId) {
        return (
            <AssessmentResult
                attemptId={selectedAttemptId}
                onBack={() => setSelectedAttemptId(null)}
            />
        )
    }

    // Display assessment history
    if (showHistory) {
        return (
            <AssessmentHistory
                onBack={() => setShowHistory(false)}
                onViewResult={(attemptId) => {
                    setShowHistory(false)
                    setSelectedAttemptId(attemptId)
                }}
            />
        )
    }

    return (
        <MainLayout>
            <div>
                <h1>Assessments</h1>
                <p>Create assessments and practice your knowledge.</p>

                {error && <p>{error}</p>}

                <button
                    type="button"
                    onClick={() => setShowHistory(true)}
                >
                    Assessment History
                </button>

                {/* Create Assessment */}
                <section>
                    <h2>Create Assessment</h2>

                    <form onSubmit={handleCreateAssessment}>
                        <div>
                            <label>Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(event) =>
                                    setTitle(event.target.value)
                                }
                                required
                            />
                        </div>

                        <div>
                            <label>Description</label>
                            <textarea
                                value={description}
                                onChange={(event) =>
                                    setDescription(event.target.value)
                                }
                            />
                        </div>

                        <div>
                            <label>Difficulty</label>
                            <select
                                value={difficulty}
                                onChange={(event) =>
                                    setDifficulty(event.target.value)
                                }
                            >
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                            </select>
                        </div>

                        <div>
                            <label>Time Limit (minutes)</label>
                            <input
                                type="number"
                                min="1"
                                value={timeLimit}
                                onChange={(event) =>
                                    setTimeLimit(event.target.value)
                                }
                                placeholder="Leave empty for no time limit"
                            />
                        </div>

                        <div>
                            <label>Passing Percentage</label>
                            <input
                                type="number"
                                min="1"
                                max="100"
                                value={passingPercentage}
                                onChange={(event) =>
                                    setPassingPercentage(event.target.value)
                                }
                                required
                            />
                        </div>

                        <div>
                            <label>Maximum Attempts</label>
                            <input
                                type="number"
                                min="1"
                                value={maxAttempts}
                                onChange={(event) =>
                                    setMaxAttempts(event.target.value)
                                }
                                placeholder="Leave empty for unlimited attempts"
                            />
                        </div>

                        <button type="submit" disabled={creating}>
                            {creating ? 'Creating...' : 'Create Assessment'}
                        </button>
                    </form>
                </section>

                {/* Available Assessments */}
                <section>
                    <h2>Available Assessments</h2>

                    {loading ? (
                        <p>Loading assessments...</p>
                    ) : assessments.length === 0 ? (
                        <p>No assessments available yet.</p>
                    ) : (
                        <ul>
                            {assessments.map((assessment) => {
                                const isOwner =
                                    String(assessment.user) === String(user?.id)

                                return (
                                    <li key={assessment.id}>
                                        <h3>{assessment.title}</h3>

                                        <p>{assessment.description}</p>

                                        <p>
                                            Difficulty: {assessment.difficulty}
                                        </p>

                                        <p>
                                            Time Limit:{' '}
                                            {assessment.time_limit
                                                ? `${assessment.time_limit} minutes`
                                                : 'No time limit'}
                                        </p>

                                        <p>
                                            Passing Percentage:{' '}
                                            {assessment.passing_percentage}%
                                        </p>

                                        <p>
                                            Status:{' '}
                                            {assessment.is_published
                                                ? 'Published'
                                                : 'Not Published'}
                                        </p>

                                        {isOwner && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedAssessment({
                                                            ...assessment,
                                                            mode: 'manage',
                                                        })
                                                    }
                                                >
                                                    Manage Questions
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleTogglePublish(assessment)
                                                    }
                                                >
                                                    {assessment.is_published
                                                        ? 'Unpublish'
                                                        : 'Publish'}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDeleteAssessment(
                                                            assessment.id
                                                        )
                                                    }
                                                >
                                                    Delete
                                                </button>
                                            </>
                                        )}

                                        {assessment.is_published && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelectedAssessment({
                                                        ...assessment,
                                                        mode: 'take',
                                                    })
                                                }
                                            >
                                                Take Assessment
                                            </button>
                                        )}
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </section>
            </div>
        </MainLayout>
    )
}

export default Assessments
