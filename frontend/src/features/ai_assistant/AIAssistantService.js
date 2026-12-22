
import api from '../../services/api'

// Get all conversations
export const getConversations = async () => {
    const response = await api.get('ai/conversations/')
    return response.data
}

// Create a new conversation
export const createConversation = async (title) => {
    const response = await api.post('ai/conversations/', { title })
    return response.data
}

// Get messages from a conversation
export const getMessages = async (conversationId) => {
    const response = await api.get(
        `ai/conversations/${conversationId}/messages/`
    )
    return response.data
}

// Send a message and receive the AI answer
export const sendMessage = async (conversationId, content) => {
    const response = await api.post(
        `ai/conversations/${conversationId}/messages/`,
        { content }
    )
    return response.data
}

// Rename a conversation
export const updateConversation = async (conversationId, title) => {
    const response = await api.patch(
        `ai/conversations/${conversationId}/`,
        { title }
    )
    return response.data
}

// Delete a conversation
export const deleteConversation = async (conversationId) => {
    const response = await api.delete(
        `ai/conversations/${conversationId}/`
    )
    return response.data
}
