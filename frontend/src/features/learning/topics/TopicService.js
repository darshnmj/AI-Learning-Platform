// Purpose: This file handles communication between the React frontend and Django Topics APIs. Keeping API calls separate makes Topics.jsx simpler.


import api from '../../../services/api'

// Get all topics
export const getTopics = async () => {
    const response = await api.get('learning/topics/')
    return response.data
}

// Get one topic
export const getTopic = async (id) => {
    const response = await api.get(`learning/topics/${id}/`)
    return response.data
}

// Create a topic
export const createTopic = async (topicData) => {
    const response = await api.post('learning/topics/', topicData)
    return response.data
}

// Update a topic
export const updateTopic = async (id, topicData) => {
    const response = await api.patch(`learning/topics/${id}/`, topicData)
    return response.data
}

// Delete a topic
export const deleteTopic = async (id) => {
    const response = await api.delete(`learning/topics/${id}/`)
    return response.data
}
