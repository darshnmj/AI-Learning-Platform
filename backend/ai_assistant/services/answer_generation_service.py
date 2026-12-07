
from documents.services.embedding_service import client

def generate_answer(question, relevent_chunks):
    context="\n\n".join(
        chunk.content for chunk in relevent_chunks
    )
    prompt = f"""
    You are an AI learning assistant.

    Answer the user's question using the provided context.

    If the answer is not available in the context,
    clearly say that the provided documents do not contain
    enough information to answer the question.

    Context:
    {context}

    Question:
    {question}

    Answer:
    """
    
    response=client.models.generate_content(
        model="gemini-3.8-flash",
        contents=prompt
    )
    return response.text