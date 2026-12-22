// Purpose: We'll create functions for every document API operation now, so the UI can call them without containing API request logic.

import api from '../../services/api'

// Get all documents
export const getDocuments = async () => {
    const response = await api.get('documents/')
    return response.data
}

// Get one document
export const getDocument = async (id) => {
    const response = await api.get(`documents/${id}/`)
    return response.data
}

// Upload a document
export const uploadDocument = async (documentData) => {
    const formData = new FormData()

    formData.append('title', documentData.title)
    formData.append('file', documentData.file)

    if (documentData.Course) {
        formData.append('Course', documentData.Course)
    }

    if (documentData.Subject) {
        formData.append('Subject', documentData.Subject)
    }

    if (documentData.topic) {
        formData.append('topic', documentData.topic)
    }

    const response = await api.post('documents/', formData)
    return response.data
}

// Update a document
export const updateDocument = async (id, documentData) => {
    const response = await api.patch(`documents/${id}/`, documentData)
    return response.data
}

// Delete a document
export const deleteDocument = async (id) => {
    const response = await api.delete(`documents/${id}/`)
    return response.data
}

// Get document processing status
export const getDocumentProcessingStatus = async (id) => {
    const response = await api.get(
        `documents/${id}/processing-status/`
    )
    return response.data
}
