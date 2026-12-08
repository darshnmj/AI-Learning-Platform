from documents.services.similarity_search_service import search_similar_chunks
from ai_assistant.services.answer_generation_service import generate_answer,generate_general_answer
from ai_assistant.services.question_classification_service import classify_question


def answer_question(question,user,conversation_history=None):

    question_type=classify_question(question,conversation_history)

    if question_type == 'general':
        answer=generate_general_answer(question,conversation_history)

    else :
        relevant_chunks = search_similar_chunks(question,user)
        answer = generate_answer(question, relevant_chunks,conversation_history)

    return answer