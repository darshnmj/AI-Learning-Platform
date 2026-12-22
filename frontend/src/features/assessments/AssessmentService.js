// This file handles all communication between our React frontend and the Django Assessment APIs. Keeping API calls here keeps our components clean.


import api from '../../services/api'

// Get all assessments (owned and published)
export const getAssessments = async () => {
    const response = await api.get('assessments/')
    return response.data
}

// Get one assessment
export const getAssessment = async (assessmentId) => {
    const response = await api.get(`assessments/${assessmentId}/`)
    return response.data
}

// Create an assessment
export const createAssessment = async (assessmentData) => {
    const response = await api.post('assessments/', assessmentData)
    return response.data
}

// Update an assessment
export const updateAssessment = async (assessmentId, assessmentData) => {
    const response = await api.patch(
        `assessments/${assessmentId}/`,
        assessmentData
    )
    return response.data
}

// Delete an assessment
export const deleteAssessment = async (assessmentId) => {
    const response = await api.delete(`assessments/${assessmentId}/`)
    return response.data
}

// Add a question to an assessment
export const createQuestion = async (assessmentId, questionData) => {
    const response = await api.post(
        `assessments/${assessmentId}/questions/`,
        questionData
    )
    return response.data
}

// Get questions for an assessment
export const getQuestions = async (assessmentId) => {
    const response = await api.get(
        `assessments/${assessmentId}/questions/list/`
    )
    return response.data
}

// Start an assessment attempt
export const startAssessment = async (assessmentId) => {
    const response = await api.post(
        `assessments/${assessmentId}/start/`
    )
    return response.data
}

// Save or update an answer
export const saveAnswer = async (attemptId, questionId, selectedAnswer) => {
    const response = await api.post(
        `assessments/attempts/${attemptId}/questions/${questionId}/answer/`,
        { selected_answer: selectedAnswer }
    )
    return response.data
}

// Submit an assessment
export const submitAssessment = async (attemptId) => {
    const response = await api.post(
        `assessments/attempts/${attemptId}/submit/`
    )
    return response.data
}

// Get all assessment attempts
export const getAttemptHistory = async () => {
    const response = await api.get('assessments/attempts/history/')
    return response.data
}

// Get attempts for one assessment
export const getAssessmentAttemptHistory = async (assessmentId) => {
    const response = await api.get(
        `assessments/${assessmentId}/attempts/history/`
    )
    return response.data
}

// Get the result of one submitted attempt
export const getAttemptResult = async (attemptId) => {
    const response = await api.get(
        `assessments/attempts/${attemptId}/result/`
    )
    return response.data
}

