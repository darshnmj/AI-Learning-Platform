// Purpose: Now we'll connect the API service to the frontend so that when a user opens the Courses page, all their courses are fetched from Django and displayed.


// Create a new Course
// Purpose: Currently, users can only view their courses. We need to allow them to create new courses from the frontend.

// Update an existing Course
// Purpose: Allow users to edit a course they have already created without creating a duplicate course.

// Delete a Course
// Purpose: Allow users to remove courses they no longer need.


import { useState, useEffect } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import {
    getCourses,
    createCourse,
    updateCourse,
    deleteCourse,
} from './CourseService'

function Courses() {
    const [courses, setCourses] = useState([])

    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')

    const [editingCourse, setEditingCourse] = useState(null)

    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const fetchCourses = async () => {
        try {
            const data = await getCourses()
            setCourses(data)
        } catch (error) {
            setError('Failed to load courses.')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchCourses()
    }, [])

    const resetForm = () => {
        setTitle('')
        setDescription('')
        setEditingCourse(null)
    }

    const handleCreateCourse = async (event) => {
        event.preventDefault()

        setError('')
        setSuccess('')
        setIsSaving(true)

        try {
            if (editingCourse) {
                await updateCourse(editingCourse.id, {
                    title,
                    description,
                })

                setSuccess('Course updated successfully.')
            } else {
                await createCourse({
                    title,
                    description,
                })

                setSuccess('Course created successfully.')
            }

            resetForm()
            await fetchCourses()

        } catch (error) {
            setError(
                editingCourse
                    ? 'Failed to update course.'
                    : 'Failed to create course.'
            )
        } finally {
            setIsSaving(false)
        }
    }

    const handleEditCourse = (course) => {
        setEditingCourse(course)
        setTitle(course.title)
        setDescription(course.description)
        setError('')
        setSuccess('')
    }

    const handleDeleteCourse = async (course) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${course.title}"?`
        )

        if (!confirmed) {
            return
        }

        setError('')
        setSuccess('')

        try {
            await deleteCourse(course.id)

            if (editingCourse?.id === course.id) {
                resetForm()
            }

            setSuccess('Course deleted successfully.')
            await fetchCourses()

        } catch (error) {
            setError('Failed to delete course.')
        }
    }

    return (
        <MainLayout title="Courses">

            <h2>My Courses</h2>

            {/* Create / Update Course Form */}
            <section>
                <h3>
                    {editingCourse ? 'Update Course' : 'Create a New Course'}
                </h3>

                <form onSubmit={handleCreateCourse}>

                    <div>
                        <label>Course Title</label>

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

                    <button type="submit" disabled={isSaving}>
                        {isSaving
                            ? 'Saving...'
                            : editingCourse
                                ? 'Update Course'
                                : 'Create Course'
                        }
                    </button>

                    {editingCourse && (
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

            {/* Course List */}
            <section>
                <h3>My Courses</h3>

                {isLoading ? (
                    <p>Loading courses...</p>
                ) : courses.length === 0 ? (
                    <p>No courses available. Create your first course.</p>
                ) : (
                    courses.map((course) => (
                        <div key={course.id}>
                            <h3>{course.title}</h3>
                            <p>{course.description}</p>

                            <p>
                                Created: {new Date(
                                    course.created_at
                                ).toLocaleDateString()}
                            </p>

                            <button
                                type="button"
                                onClick={() => handleEditCourse(course)}
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                onClick={() => handleDeleteCourse(course)}
                            >
                                Delete
                            </button>
                        </div>
                    ))
                )}
            </section>

        </MainLayout>
    )
}

export default Courses
