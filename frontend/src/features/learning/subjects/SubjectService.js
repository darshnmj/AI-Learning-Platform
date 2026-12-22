


import api from '../../../services/api'

// Get all subjects
export const getSubjects = async () => {
    const response = await api.get('learning/subjects/')

    return response.data
}

// Get one subject
export const getSubject = async (id) => {
    const response = await api.get(`learning/subjects/${id}/`)

    return response.data
}

// Create a subject
export const createSubject = async (subjectData) => {
    const response = await api.post('learning/subjects/', subjectData)

    return response.data
}

// Update a subject
export const updateSubject = async (id, subjectData) => {
    const response = await api.patch(
        `learning/subjects/${id}/`,
        subjectData
    )

    return response.data
}

// Delete a subject
export const deleteSubject = async (id) => {
    const response = await api.delete(`learning/subjects/${id}/`)

    return response.data
}
