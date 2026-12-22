// Display all Topics
// Purpose: Before adding create, update, and delete functionality, we'll first make sure the frontend can retrieve Topics from Django and display them.


// Create a Topic
// Purpose: Allow users to create Topics under an existing Subject.

// Update a Topic
// Purpose: Allow users to edit an existing Topic's title, description, or assigned Subject.

// Delete a Topic
// Purpose: Allow users to remove Topics they no longer need.

import { useState, useEffect } from 'react'
import MainLayout from '../../../components/layout/MainLayout'
import {
    getTopics,
    createTopic,
    updateTopic,
    deleteTopic,
} from './TopicService'
import { getSubjects } from '../subjects/SubjectService'

function Topics() {
    const [topics, setTopics] = useState([])
    const [subjects, setSubjects] = useState([])

    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [subject, setSubject] = useState('')

    const [editingTopic, setEditingTopic] = useState(null)

    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Fetch all topics
    const fetchTopics = async () => {
        try {
            const data = await getTopics()
            setTopics(data)
        } catch (error) {
            setError('Failed to load topics.')
        } finally {
            setIsLoading(false)
        }
    }

    // Fetch all subjects
    const fetchSubjects = async () => {
        try {
            const data = await getSubjects()
            setSubjects(data)
        } catch (error) {
            setError('Failed to load subjects.')
        }
    }

    useEffect(() => {
        fetchTopics()
        fetchSubjects()
    }, [])

    // Reset the form
    const resetForm = () => {
        setTitle('')
        setDescription('')
        setSubject('')
        setEditingTopic(null)
    }

    // Create or update a topic
    const handleSaveTopic = async (event) => {
        event.preventDefault()

        setError('')
        setSuccess('')
        setIsSaving(true)

        const topicData = {
            title,
            description,
            subject,
        }

        try {
            if (editingTopic) {
                await updateTopic(editingTopic.id, topicData)
                setSuccess('Topic updated successfully.')
            } else {
                await createTopic(topicData)
                setSuccess('Topic created successfully.')
            }

            resetForm()
            await fetchTopics()

        } catch (error) {
            setError(
                editingTopic
                    ? 'Failed to update topic.'
                    : 'Failed to create topic.'
            )
        } finally {
            setIsSaving(false)
        }
    }

    // Select a topic for editing
    const handleEditTopic = (topic) => {
        setEditingTopic(topic)
        setTitle(topic.title)
        setDescription(topic.description)
        setSubject(topic.subject)
        setError('')
        setSuccess('')
    }

    // Delete a topic
    const handleDeleteTopic = async (topic) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${topic.title}"?`
        )

        if (!confirmed) {
            return
        }

        setError('')
        setSuccess('')

        try {
            await deleteTopic(topic.id)

            // Reset form if the deleted topic was being edited
            if (editingTopic?.id === topic.id) {
                resetForm()
            }

            setSuccess('Topic deleted successfully.')
            await fetchTopics()

        } catch (error) {
            setError('Failed to delete topic.')
        }
    }

    return (
        <MainLayout title="Topics">

            <h2>My Topics</h2>

            {/* Create / Update Topic Form */}
            <section>
                <h3>
                    {editingTopic ? 'Update Topic' : 'Create a New Topic'}
                </h3>

                <form onSubmit={handleSaveTopic}>

                    <div>
                        <label>Topic Title</label>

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
                        <label>Select Subject</label>

                        <select
                            value={subject}
                            onChange={(event) => setSubject(event.target.value)}
                            required
                        >
                            <option value="">Select a Subject</option>

                            {subjects.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" disabled={isSaving}>
                        {isSaving
                            ? 'Saving...'
                            : editingTopic
                                ? 'Update Topic'
                                : 'Create Topic'
                        }
                    </button>

                    {editingTopic && (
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

            {/* Topic List */}
            <section>
                <h3>All Topics</h3>

                {isLoading ? (
                    <p>Loading topics...</p>
                ) : topics.length === 0 ? (
                    <p>No topics available. Create your first topic.</p>
                ) : (
                    topics.map((topic) => {
                        const assignedSubject = subjects.find(
                            (item) => item.id === topic.subject
                        )

                        return (
                            <div key={topic.id}>
                                <h3>{topic.title}</h3>

                                <p>{topic.description}</p>

                                <p>
                                    Subject: {assignedSubject
                                        ? assignedSubject.title
                                        : 'Subject not found'}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => handleEditTopic(topic)}
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDeleteTopic(topic)}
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

export default Topics
