from documents.services.similarity_search_service import search_similar_chunks
from ai_assistant.services.answer_generation_service import generate_answer


def answer_question(question,user):

    relevant_chunks = search_similar_chunks(question,user)

    answer = generate_answer(question, relevant_chunks)

    return answer