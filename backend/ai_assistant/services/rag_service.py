from documents.services.similarity_search_service import search_similar_chunks
from ai_assistant.services.answer_generation_service import generate_answer


def answer_question(question,user,conversation_history=None):

    relevant_chunks = search_similar_chunks(question,user)

    answer = generate_answer(question, relevant_chunks,conversation_history)

    return answer