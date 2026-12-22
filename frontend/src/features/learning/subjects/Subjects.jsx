// Display all Subjects
// Purpose: Fetch all subjects belonging to the logged-in user and display them on the Subjects page.

// Create a Subject
// Purpose: Allow users to create subjects and optionally associate them with an existing course.

// Update a Subject
// Purpose: Allow users to edit an existing subject's title, description, and associated course.

// Delete a Subject
// Purpose: Allow users to remove subjects they no longer need.


import { useState, useEffect } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import {
    getSubjects,
    createSubject,
    updateSubject,
    deleteSubject,
} from './SubjectService'
import { getCourses } from '../courses/CourseService'

function Subjects() {
    const [subjects, setSubjects] = useState([])
    const [courses, setCourses] = useState([])

    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [course, setCourse] = useState('')

    const [editingSubject, setEditingSubject] = useState(null)

    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const fetchSubjects = async () => {
        try {
            const data = await getSubjects()
            setSubjects(data)
        } catch (error) {
            setError('Failed to load subjects.')
        } finally {
            setIsLoading(false)
        }
    }

    const fetchCourses = async () => {
        try {
            const data = await getCourses()
            setCourses(data)
        } catch (error) {
            setError('Failed to load courses.')
        }
    }

    useEffect(() => {
        fetchSubjects()
        fetchCourses()
    }, [])

    const resetForm = () => {
        setTitle('')
        setDescription('')
        setCourse('')
        setEditingSubject(null)
    }

    const handleCreateSubject = async (event) => {
        event.preventDefault()

        setError('')
        setSuccess('')
        setIsSaving(true)

        const subjectData = {
            title,
            description,
            course: course || null,
        }

        try {
            if (editingSubject) {
                await updateSubject(editingSubject.id, subjectData)
                setSuccess('Subject updated successfully.')
            } else {
                await createSubject(subjectData)
                setSuccess('Subject created successfully.')
            }

            resetForm()
            await fetchSubjects()

        } catch (error) {
            setError(
                editingSubject
                    ? 'Failed to update subject.'
                    : 'Failed to create subject.'
            )
        } finally {
            setIsSaving(false)
        }
    }

    const handleEditSubject = (subject) => {
        setEditingSubject(subject)
        setTitle(subject.title)
        setDescription(subject.description)
        setCourse(subject.course || '')
        setError('')
        setSuccess('')
    }

    const handleDeleteSubject = async (subject) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${subject.title}"?`
        )

        if (!confirmed) {
            return
        }

        setError('')
        setSuccess('')

        try {
            await deleteSubject(subject.id)

            if (editingSubject?.id === subject.id) {
                resetForm()
            }

            setSuccess('Subject deleted successfully.')
            await fetchSubjects()

        } catch (error) {
            setError('Failed to delete subject.')
        }
    }

    return (
        <MainLayout title="Subjects">

            <h2>My Subjects</h2>

            {/* Create / Update Subject Form */}
            <section>
                <h3>
                    {editingSubject ? 'Update Subject' : 'Create a New Subject'}
                </h3>

                <form onSubmit={handleCreateSubject}>

                    <div>
                        <label>Subject Title</label>

                        <input
                            type="text"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label>Description</label>

                        <textarea
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                        />
                    </div>

                    <div>
                        <label>Select Course (Optional)</label>

                        <select
                            value={course}
                            onChange={(event) => setCourse(event.target.value)}
                        >
                            <option value="">No Course</option>

                            {courses.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" disabled={isSaving}>
                        {isSaving
                            ? 'Saving...'
                            : editingSubject
                                ? 'Update Subject'
                                : 'Create Subject'
                        }
                    </button>

                    {editingSubject && (
                        <button
                            type="button"
                            onClick={resetForm}
                            disabled={isSaving}
                        >
                            Cancel
                        </button>
                    )}

                </form>
            </section>

            {success && <p>{success}</p>}
            {error && <p>{error}</p>}

            {/* Subject List */}
            <section>
                <h3>My Subjects</h3>

                {isLoading ? (
                    <p>Loading subjects...</p>
                ) : subjects.length === 0 ? (
                    <p>No subjects available. Create your first subject.</p>
                ) : (
                    subjects.map((subject) => {
                        const assignedCourse = courses.find(
                            (item) => item.id === subject.course
                        )

                        return (
                            <div key={subject.id}>
                                <h3>{subject.title}</h3>
                                <p>{subject.description}</p>

                                <p>
                                    Course: {assignedCourse
                                        ? assignedCourse.title
                                        : 'Not assigned'}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => handleEditSubject(subject)}
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDeleteSubject(subject)}
                                >
                                    Delete
                                </button>
                            </div>
                        )
                    })
                )}
            </section>

        </MainLayout>
    )
}

export default Subjects
