
from documents.services.embedding_service import client

def generate_answer(question, relevent_chunks,conversation_history=None):
    context="\n\n".join(
        chunk.content for chunk in relevent_chunks
    )
    
    history="\n".join(
        f'{message.role}:{message.content}' for message in (conversation_history or [])
    )
    prompt = f"""
    You are an AI learning assistant.

    Use the conversation history to understand
    the user's current question and its context.

    Answer the user's question using the provided document context.

    If the answer is not available in the context,
    clearly say that the provided documents do not contain
    enough information to answer the question.

    Conversation History:
    {history}

    Document Context:
    {context}

    Current Question:
    {question}

    Answer:
    """
    
    response=client.models.generate_content(
        model="gemini-3.8-flash",
        contents=prompt
    )
    return response.text


def generate_general_answer(question,converstation_history=None):
    
    history='\n'.join(
        f'{message.role}:{message.content}' for message in (converstation_history or [])
    )
    
    prompt = f"""
    You are an AI learning assistant.

    Answer the user's question helpfully and naturally.

    Conversation History:
    {history}

    Current Question:
    {question}

    Answer:
    """
    response=client.models.generate_content(
        model="gemini-3.8-flash",
        contents=prompt
    )
    return response.text