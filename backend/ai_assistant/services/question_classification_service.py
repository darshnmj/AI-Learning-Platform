# This will determine whether a question needs document knowledge (document) or a general response (general). (for HybridAI Chat)
# use Gemini to classify the user's question.

# The Question Classification Service decides whether a user's question needs information from uploaded documents or can be answered using general AI knowledge.
# It classifies questions into two categories:
# - general: Sends the question directly to Gemini for a normal response.
# - document: Searches the user's uploaded documents, retrieves relevant chunks, and generates an answer using that context.


from documents.services.embedding_service import client

def classify_question(question,conversation_history=None):
    
    history='\n'.join(
        f'{message.role}:{message.content}' for message in (conversation_history or [])
    )
    
    prompt = f"""
    You are a question classification assistant.

    Classify the user's latest question into exactly one category:

    1. general - Greetings, general knowledge, programming
       concepts, and questions that don't require uploaded documents.

    2. document - Questions that require information
       from the user's uploaded documents.

    Use conversation history to understand follow-up questions.

    Conversation History:
    {history}

    Current Question:
    {question}

    Return only one word: general or document.
    """
    response=client.models.generate_content(
        model="gemini-3.8-flash",
        contents=prompt
    )
    
    return response.text.strip().lower()