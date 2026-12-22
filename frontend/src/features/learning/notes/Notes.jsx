
// Display all Notes
// Purpose: Retrieve Notes from Django and display them along with their associated Course, Subject, and Topic names.

// Create a Note
// Purpose: Allow users to save their own learning notes and optionally associate them with a Course, Subject, and Topic.

// Update a Note
// Purpose: Allow users to edit an existing Note's title, content, or associated Course, Subject, and Topic.

// Delete a Note
// Purpose: Allow users to permanently delete notes they no longer need.


import { useState, useEffect } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import {
    getNotes,
    createNote,
    updateNote,
    deleteNote,
} from './NoteService'
import { getCourses } from '../courses/CourseService'
import { getSubjects } from '../subjects/SubjectService'
import { getTopics } from '../topics/TopicService'

function Notes() {
    const [notes, setNotes] = useState([])
    const [courses, setCourses] = useState([])
    const [subjects, setSubjects] = useState([])
    const [topics, setTopics] = useState([])

    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [course, setCourse] = useState('')
    const [subject, setSubject] = useState('')
    const [topic, setTopic] = useState('')

    const [editingNote, setEditingNote] = useState(null)

    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Fetch all notes
    const fetchNotes = async () => {
        try {
            const data = await getNotes()
            setNotes(data)
        } catch (error) {
            setError('Failed to load notes.')
        } finally {
            setIsLoading(false)
        }
    }

    // Fetch courses
    const fetchCourses = async () => {
        try {
            const data = await getCourses()
            setCourses(data)
        } catch (error) {
            setError('Failed to load courses.')
        }
    }

    // Fetch subjects
    const fetchSubjects = async () => {
        try {
            const data = await getSubjects()
            setSubjects(data)
        } catch (error) {
            setError('Failed to load subjects.')
        }
    }

    // Fetch topics
    const fetchTopics = async () => {
        try {
            const data = await getTopics()
            setTopics(data)
        } catch (error) {
            setError('Failed to load topics.')
        }
    }

    useEffect(() => {
        fetchNotes()
        fetchCourses()
        fetchSubjects()
        fetchTopics()
    }, [])

    // Reset form
    const resetForm = () => {
        setTitle('')
        setContent('')
        setCourse('')
        setSubject('')
        setTopic('')
        setEditingNote(null)
    }

    // Create or update a note
    const handleSaveNote = async (event) => {
        event.preventDefault()

        setError('')
        setSuccess('')
        setIsSaving(true)

        const noteData = {
            title,
            content,
            course: course || null,
            subject: subject || null,
            topic: topic || null,
        }

        try {
            if (editingNote) {
                await updateNote(editingNote.id, noteData)
                setSuccess('Note updated successfully.')
            } else {
                await createNote(noteData)
                setSuccess('Note created successfully.')
            }

            resetForm()
            await fetchNotes()

        } catch (error) {
            setError(
                editingNote
                    ? 'Failed to update note.'
                    : 'Failed to create note.'
            )
        } finally {
            setIsSaving(false)
        }
    }

    // Select a note for editing
    const handleEditNote = (note) => {
        setEditingNote(note)
        setTitle(note.title)
        setContent(note.content)
        setCourse(note.course || '')
        setSubject(note.subject || '')
        setTopic(note.topic || '')
        setError('')
        setSuccess('')
    }

    // Delete a note
    const handleDeleteNote = async (note) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${note.title}"?`
        )

        if (!confirmed) {
            return
        }

        setError('')
        setSuccess('')

        try {
            await deleteNote(note.id)

            if (editingNote?.id === note.id) {
                resetForm()
            }

            setSuccess('Note deleted successfully.')
            await fetchNotes()

        } catch (error) {
            setError('Failed to delete note.')
        }
    }

    return (
        <MainLayout title="Notes">

            <h2>My Notes</h2>

            {/* Create / Update Note Form */}
            <section>
                <h3>
                    {editingNote ? 'Update Note' : 'Create a New Note'}
                </h3>

                <form onSubmit={handleSaveNote}>

                    <div>
                        <label>Note Title</label>

                        <input
                            type="text"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label>Note Content</label>

                        <textarea
                            value={content}
                            onChange={(event) => setContent(event.target.value)}
                            required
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

                    <div>
                        <label>Select Subject (Optional)</label>

                        <select
                            value={subject}
                            onChange={(event) => setSubject(event.target.value)}
                        >
                            <option value="">No Subject</option>

                            {subjects.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label>Select Topic (Optional)</label>

                        <select
                            value={topic}
                            onChange={(event) => setTopic(event.target.value)}
                        >
                            <option value="">No Topic</option>

                            {topics.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" disabled={isSaving}>
                        {isSaving
                            ? 'Saving...'
                            : editingNote
                                ? 'Update Note'
                                : 'Create Note'
                        }
                    </button>

                    {editingNote && (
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

            {/* Notes List */}
            <section>
                <h3>All Notes</h3>

                {isLoading ? (
                    <p>Loading notes...</p>
                ) : notes.length === 0 ? (
                    <p>No notes available yet.</p>
                ) : (
                    notes.map((note) => {
                        const assignedCourse = courses.find(
                            (item) => item.id === note.course
                        )

                        const assignedSubject = subjects.find(
                            (item) => item.id === note.subject
                        )

                        const assignedTopic = topics.find(
                            (item) => item.id === note.topic
                        )

                        return (
                            <div key={note.id}>
                                <h3>{note.title}</h3>
                                <p>{note.content}</p>

                                <p>
                                    Course: {assignedCourse
                                        ? assignedCourse.title
                                        : 'Not assigned'}
                                </p>

                                <p>
                                    Subject: {assignedSubject
                                        ? assignedSubject.title
                                        : 'Not assigned'}
                                </p>

                                <p>
                                    Topic: {assignedTopic
                                        ? assignedTopic.title
                                        : 'Not assigned'}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => handleEditNote(note)}
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDeleteNote(note)}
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

export default Notes
