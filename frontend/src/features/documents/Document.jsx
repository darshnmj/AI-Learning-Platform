

// Purpose: Documents.jsx will manage the document list, while UploadDocument.jsx handles uploading.
// When an upload succeeds, the child component calls onUploadSuccess, and the parent refreshes the document list automatically.

// Add delete functionality
// Purpose: Users should be able to remove documents they no longer need. Your backend already supports DELETE /api/documents/{document_id}/.

// Each document should display its own processing status. This lets users know whether the document is ready for the AI Assistant to use.


import { useState, useEffect } from 'react'
import MainLayout from '../../components/layout/MainLayout'
import {
    getDocuments,
    deleteDocument,
} from './DocumentService'
import UploadDocument from './UploadDocument'
import DocumentProcessingStatus from './DocumentProcessingStatus'

function Documents() {
    const [documents, setDocuments] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [deletingId, setDeletingId] = useState(null)

    const fetchDocuments = async () => {
        try {
            setError('')
            const data = await getDocuments()
            setDocuments(data)
        } catch (error) {
            setError('Failed to fetch documents.')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchDocuments()
    }, [])

    const handleDeleteDocument = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this document?'
        )

        if (!confirmed) return

        try {
            setDeletingId(id)
            setError('')
            setSuccess('')

            await deleteDocument(id)

            setSuccess('Document deleted successfully.')

            await fetchDocuments()
        } catch (error) {
            setError('Failed to delete document.')
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <MainLayout title="Documents">

            <UploadDocument onUploadSuccess={fetchDocuments} />

            <hr />

            <h2>My Documents</h2>

            {isLoading && <p>Loading documents...</p>}

            {error && <p>{error}</p>}
            {success && <p>{success}</p>}

            {!isLoading && !error && documents.length === 0 && (
                <p>No documents uploaded yet.</p>
            )}

            {!isLoading && documents.length > 0 && (
                <div>
                    {documents.map((document) => (
                        <div key={document.id}>
                            <h3>{document.title}</h3>

                            <p>File Type: {document.file_type}</p>

                            <p>
                                File Size: {
                                    (document.file_size / (1024 * 1024)).toFixed(2)
                                } MB
                            </p>

                            <p>
                                Uploaded: {
                                    new Date(document.created_at).toLocaleDateString()
                                }
                            </p>

                            <DocumentProcessingStatus
                                documentId={document.id}
                            />

                            <button
                                onClick={() => handleDeleteDocument(document.id)}
                                disabled={deletingId === document.id}
                            >
                                {deletingId === document.id
                                    ? 'Deleting...'
                                    : 'Delete'}
                            </button>
                        </div>
                    ))}
                </div>
            )}

        </MainLayout>
    )
}

export default Documents
