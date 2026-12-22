// Create NoteService.js
// Purpose: This service handles all API requests for creating, retrieving, updating, and deleting Notes.

import api from '../../../services/api'

// Get all notes
export const getNotes = async () => {
    const response = await api.get('learning/notes/')
    return response.data
}

// Get one note
export const getNote = async (id) => {
    const response = await api.get(`learning/notes/${id}/`)
    return response.data
}

// Create a note
export const createNote = async (noteData) => {
    const response = await api.post('learning/notes/', noteData)
    return response.data
}

// Update a note
export const updateNote = async (id, noteData) => {
    const response = await api.patch(`learning/notes/${id}/`, noteData)
    return response.data
}

// Delete a note
export const deleteNote = async (id) => {
    const response = await api.delete(`learning/notes/${id}/`)
    return response.data
}
