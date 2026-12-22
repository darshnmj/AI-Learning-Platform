// Build ManageQuestions.jsx
// Purpose: This component allows an assessment creator to add MCQ questions to a selected assessment and view the questions already added.

// It will:
// - Fetch existing questions.
// - Add a question with four options.
// - Let the creator select the correct answer.
// - Add an explanation.
// - Set marks for each question.


// Add a Back button to ManageQuestions.jsx
// We need this so creators can return to the assessment list after adding or viewing questions.



import { useState, useEffect } from 'react'
import MainLayout from '../../components/layout/MainLayout'
import {
    getQuestions,
    createQuestion,
} from './AssessmentService'

function ManageQuestions({ assessment, onBack }) {
    const [questions, setQuestions] = useState([])

    const [questionText, setQuestionText] = useState('')
    const [options, setOptions] = useState(['', '', '', ''])
    const [correctAnswer, setCorrectAnswer] = useState('')
    const [explanation, setExplanation] = useState('')
    const [marks, setMarks] = useState(1)

    const [loading, setLoading] = useState(true)
    const [creating, setCreating] = useState(false)
    const [error, setError] = useState('')

    // Load existing questions
    const loadQuestions = async () => {
        try {
            const data = await getQuestions(assessment.id)
            setQuestions(data)
        } catch (error) {
            setError('Failed to load questions.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadQuestions()
    }, [assessment.id])

    // Update one answer option
    const handleOptionChange = (index, value) => {
        setOptions((previous) =>
            previous.map((option, optionIndex) =>
                optionIndex === index ? value : option
            )
        )
    }

    // Add a new question
    const handleCreateQuestion = async (event) => {
        event.preventDefault()
        setError('')

        const cleanedOptions = options.map((option) => option.trim())

        if (cleanedOptions.some((option) => !option)) {
            setError('Please fill in all four options.')
            return
        }

        if (new Set(cleanedOptions).size !== cleanedOptions.length) {
            setError('All four options must be different.')
            return
        }

        if (!correctAnswer || !cleanedOptions.includes(correctAnswer)) {
            setError('Please select a valid correct answer.')
            return
        }

        setCreating(true)

        const questionData = {
            question_text: questionText,
            question_type: 'mcq',
            options: cleanedOptions,
            correct_answer: correctAnswer,
            explanation,
            marks: Number(marks),
        }

        try {
            const newQuestion = await createQuestion(
                assessment.id,
                questionData
            )

            setQuestions((previous) => [
                ...previous,
                newQuestion,
            ])

            setQuestionText('')
            setOptions(['', '', '', ''])
            setCorrectAnswer('')
            setExplanation('')
            setMarks(1)
        } catch (error) {
            setError('Failed to create question. Please check your details.')
        } finally {
            setCreating(false)
        }
    }

    return (
        <MainLayout>
            <div>
                <button type="button" onClick={onBack}>
                    Back to Assessments
                </button>

                <h1>Manage Questions</h1>
                <p>Assessment: {assessment.title}</p>

                {error && <p>{error}</p>}

                <section>
                    <h2>Add Question</h2>

                    <form onSubmit={handleCreateQuestion}>
                        <div>
                            <label>Question</label>
                            <textarea
                                value={questionText}
                                onChange={(event) =>
                                    setQuestionText(event.target.value)
                                }
                                required
                            />
                        </div>

                        <div>
                            <label>Answer Options</label>

                            {options.map((option, index) => (
                                <div key={index}>
                                    <label>Option {index + 1}</label>

                                    <input
                                        type="text"
                                        value={option}
                                        onChange={(event) =>
                                            handleOptionChange(
                                                index,
                                                event.target.value
                                            )
                                        }
                                        required
                                    />
                                </div>
                            ))}
                        </div>

                        <div>
                            <label>Correct Answer</label>

                            <select
                                value={correctAnswer}
                                onChange={(event) =>
                                    setCorrectAnswer(event.target.value)
                                }
                                required
                            >
                                <option value="">
                                    Select correct answer
                                </option>

                                {options.map((option, index) => (
                                    <option
                                        key={index}
                                        value={option}
                                        disabled={!option.trim()}
                                    >
                                        {option.trim() ||
                                            `Option ${index + 1}`}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label>Explanation</label>

                            <textarea
                                value={explanation}
                                onChange={(event) =>
                                    setExplanation(event.target.value)
                                }
                            />
                        </div>

                        <div>
                            <label>Marks</label>

                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={marks}
                                onChange={(event) =>
                                    setMarks(event.target.value)
                                }
                                required
                            />
                        </div>

                        <button type="submit" disabled={creating}>
                            {creating ? 'Adding...' : 'Add Question'}
                        </button>
                    </form>
                </section>

                <section>
                    <h2>Existing Questions</h2>

                    {loading ? (
                        <p>Loading questions...</p>
                    ) : questions.length === 0 ? (
                        <p>No questions added yet.</p>
                    ) : (
                        <ul>
                            {questions.map((question, index) => (
                                <li key={question.id}>
                                    <h3>
                                        Question {index + 1}: {question.question_text}
                                    </h3>

                                    <ul>
                                        {question.options.map((option, optionIndex) => (
                                            <li key={optionIndex}>
                                                {option}
                                            </li>
                                        ))}
                                    </ul>

                                    <p>Marks: {question.marks}</p>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </MainLayout>
    )
}

export default ManageQuestions
