

// Purpose: This component will handle everything related to uploading a document, including file selection, title, optional learning associations, validation and upload feedback.
import { useState, useEffect, useRef } from 'react'
import { uploadDocument } from './DocumentService'
import { getCourses } from '../learning/courses/CourseService'
import { getSubjects } from '../learning/subjects/SubjectService'
import { getTopics } from '../learning/topics/TopicService'

function UploadDocument({ onUploadSuccess }) {
    const [title, setTitle] = useState('')
    const [file, setFile] = useState(null)

    const [course, setCourse] = useState('')
    const [subject, setSubject] = useState('')
    const [topic, setTopic] = useState('')

    const [courses, setCourses] = useState([])
    const [subjects, setSubjects] = useState([])
    const [topics, setTopics] = useState([])

    const [isUploading, setIsUploading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const fileInputRef = useRef(null)

    useEffect(() => {
        const fetchLearningData = async () => {
            try {
                const [courseData, subjectData, topicData] = await Promise.all([
                    getCourses(),
                    getSubjects(),
                    getTopics(),
                ])

                setCourses(courseData)
                setSubjects(subjectData)
                setTopics(topicData)
            } catch (error) {
                setError('Failed to load courses, subjects or topics.')
            }
        }

        fetchLearningData()
    }, [])

    const resetForm = () => {
        setTitle('')
        setFile(null)
        setCourse('')
        setSubject('')
        setTopic('')

        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const handleUpload = async (e) => {
        e.preventDefault()

        setError('')
        setSuccess('')

        if (!title.trim() || !file) {
            setError('Please provide a title and select a file.')
            return
        }

        if (file.size > 10 * 1024 * 1024) {
            setError('File size must not exceed 10 MB.')
            return
        }

        try {
            setIsUploading(true)

            await uploadDocument({
                title: title.trim(),
                file,
                Course: course,
                Subject: subject,
                topic,
            })

            setSuccess('Document uploaded successfully. Processing has started.')

            resetForm()

            if (onUploadSuccess) {
                await onUploadSuccess()
            }
        } catch (error) {
            const responseError = error.response?.data

            if (responseError?.error) {
                setError(responseError.error)
            } else if (responseError) {
                setError('Please check the document details and try again.')
            } else {
                setError('Failed to upload document.')
            }
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <section>
            <h2>Upload Document</h2>

            <form onSubmit={handleUpload}>

                <div>
                    <label>Document Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label>Select File</label>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.docx,.txt,.pptx,.xlsx,.jpg,.jpeg,.png"
                        onChange={(e) => setFile(e.target.files[0] || null)}
                        required
                    />
                    <p>Supported formats: PDF, DOCX, TXT, PPTX, XLSX, JPG, JPEG, PNG</p>
                    <p>Maximum file size: 10 MB</p>
                </div>

                <div>
                    <label>Course (Optional)</label>
                    <select
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                    >
                        <option value="">Select Course</option>

                        {courses.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.title}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Subject (Optional)</label>
                    <select
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                    >
                        <option value="">Select Subject</option>

                        {subjects.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.title}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Topic (Optional)</label>
                    <select
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                    >
                        <option value="">Select Topic</option>

                        {topics.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.title}
                            </option>
                        ))}
                    </select>
                </div>

                <button type="submit" disabled={isUploading}>
                    {isUploading ? 'Uploading...' : 'Upload Document'}
                </button>

            </form>

            {error && <p>{error}</p>}
            {success && <p>{success}</p>}
        </section>
    )
}

export default UploadDocument
