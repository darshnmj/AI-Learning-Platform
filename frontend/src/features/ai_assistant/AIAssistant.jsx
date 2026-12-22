// Purpose: This component will provide the actual chat interface. Users will be able to:
// - View their previous conversations.
// - Start a new conversation.
// - Select a conversation and view its messages.
// - Send messages and receive AI responses.
// - Delete conversations.


import { useState, useEffect } from 'react'
import MainLayout from '../../components/layout/MainLayout'
import {
    getConversations,
    createConversation,
    getMessages,
    sendMessage,
    deleteConversation,
} from './AIService'

function AIAssistant() {
    const [conversations, setConversations] = useState([])
    const [activeConversation, setActiveConversation] = useState(null)
    const [messages, setMessages] = useState([])
    const [question, setQuestion] = useState('')

    const [loading, setLoading] = useState(true)
    const [messagesLoading, setMessagesLoading] = useState(false)
    const [sending, setSending] = useState(false)
    const [error, setError] = useState('')

    // Load previous conversations
    const loadConversations = async () => {
        try {
            const data = await getConversations()
            setConversations(data)
        } catch (error) {
            setError('Failed to load conversations.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadConversations()
    }, [])

    // Create a new conversation
    const handleNewConversation = async () => {
        setError('')

        try {
            const conversation = await createConversation('New Conversation')

            setConversations((previous) => [
                conversation,
                ...previous,
            ])

            setActiveConversation(conversation)
            setMessages([])
        } catch (error) {
            setError('Failed to create a new conversation.')
        }
    }

    // Select a conversation and load its messages
    const handleSelectConversation = async (conversation) => {
        setActiveConversation(conversation)
        setMessages([])
        setError('')
        setMessagesLoading(true)

        try {
            const data = await getMessages(conversation.id)
            setMessages(data)
        } catch (error) {
            setError('Failed to load messages.')
        } finally {
            setMessagesLoading(false)
        }
    }

    // Send a message to the AI
    const handleSendMessage = async (event) => {
        event.preventDefault()

        const content = question.trim()

        if (!content || !activeConversation || sending) {
            return
        }

        setError('')
        setSending(true)
        setQuestion('')

        try {
            const response = await sendMessage(
                activeConversation.id,
                content
            )

            setMessages((previous) => [
                ...previous,
                response.user_message,
                response.assistant_message,
            ])

            await loadConversations()
        } catch (error) {
            setQuestion(content)
            setError('Failed to send message. Please try again.')
        } finally {
            setSending(false)
        }
    }

    // Delete a conversation
    const handleDeleteConversation = async (conversationId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this conversation?'
        )

        if (!confirmed) {
            return
        }

        try {
            await deleteConversation(conversationId)

            setConversations((previous) =>
                previous.filter(
                    (conversation) => conversation.id !== conversationId
                )
            )

            if (activeConversation?.id === conversationId) {
                setActiveConversation(null)
                setMessages([])
            }
        } catch (error) {
            setError('Failed to delete conversation.')
        }
    }

    return (
        <MainLayout>
            <div>
                <h1>AI Assistant</h1>
                <p>Ask questions and learn with your AI assistant.</p>

                <div>
                    <section>
                        <h2>Conversations</h2>

                        <button
                            type="button"
                            onClick={handleNewConversation}
                        >
                            New Chat
                        </button>

                        {loading ? (
                            <p>Loading conversations...</p>
                        ) : conversations.length === 0 ? (
                            <p>No conversations yet.</p>
                        ) : (
                            <ul>
                                {conversations.map((conversation) => (
                                    <li key={conversation.id}>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSelectConversation(conversation)
                                            }
                                        >
                                            {conversation.title}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDeleteConversation(conversation.id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section>
                        <h2>
                            {activeConversation
                                ? activeConversation.title
                                : 'Start a conversation'}
                        </h2>

                        {error && <p>{error}</p>}

                        {!activeConversation ? (
                            <p>Create a new chat to start asking questions.</p>
                        ) : messagesLoading ? (
                            <p>Loading messages...</p>
                        ) : (
                            <div>
                                {messages.length === 0 ? (
                                    <p>Ask your first question!</p>
                                ) : (
                                    messages.map((message) => (
                                        <div key={message.id}>
                                            <strong>
                                                {message.role === 'user'
                                                    ? 'You'
                                                    : 'AI Assistant'}
                                            </strong>

                                            <p>{message.content}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        <form onSubmit={handleSendMessage}>
                            <textarea
                                value={question}
                                onChange={(event) =>
                                    setQuestion(event.target.value)
                                }
                                placeholder="Ask your question..."
                                disabled={
                                    !activeConversation ||
                                    sending ||
                                    messagesLoading
                                }
                            />

                            <button
                                type="submit"
                                disabled={
                                    !activeConversation ||
                                    !question.trim() ||
                                    sending ||
                                    messagesLoading
                                }
                            >
                                {sending ? 'Sending...' : 'Send'}
                            </button>
                        </form>
                    </section>
                </div>
            </div>
        </MainLayout>
    )
}

export default AIAssistant
