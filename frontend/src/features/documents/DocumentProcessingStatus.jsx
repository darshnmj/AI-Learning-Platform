// Purpose: This component will periodically check the backend to see whether document processing is pending, processing, completed or failed.
// We'll keep it separate from Documents.jsx because status polling is its own responsibility.

import { useState, useEffect } from 'react'
import { getDocumentProcessingStatus } from './DocumentService'

function DocumentProcessingStatus({ documentId }) {
    const [status, setStatus] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => {
        let intervalId

        const fetchStatus = async () => {
            try {
                const data = await getDocumentProcessingStatus(documentId)

                setStatus(data)
                setError('')

                // Stop polling when processing finishes
                if (
                    data.status === 'completed' ||
                    data.status === 'failed'
                ) {
                    clearInterval(intervalId)
                }
            } catch (error) {
                setError('Unable to fetch processing status.')
            }
        }

        fetchStatus()

        // Check processing status every 5 seconds
        intervalId = setInterval(fetchStatus, 5000)

        return () => {
            clearInterval(intervalId)
        }
    }, [documentId])

    if (error && !status) {
        return <p>{error}</p>
    }

    if (!status) {
        return <p>Checking processing status...</p>
    }

    return (
        <div>
            <p>
                Processing Status: {status.status}
            </p>

            {status.status === 'pending' && (
                <p>Document is waiting to be processed.</p>
            )}

            {status.status === 'processing' && (
                <p>Document is currently being processed.</p>
            )}

            {status.status === 'completed' && (
                <p>Document processing completed successfully.</p>
            )}

            {status.status === 'failed' && (
                <div>
                    <p>Document processing failed.</p>

                    {status.error_message && (
                        <p>Error: {status.error_message}</p>
                    )}
                </div>
            )}

            {error && <p>{error}</p>}
        </div>
    )
}

export default DocumentProcessingStatus
