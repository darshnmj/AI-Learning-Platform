# generates embeddings (converts text into numerical vectors).
from google import genai
from django.conf import settings
import numpy as np

client=genai.Client(
    api_key=settings.GEMINI_API_KEY
)


def generate_embedding(text):
    response=client.models.embed_content(
        model='gemini-embedding-001',
        contents=text,
        config={
            'output_dimensionality':1536
        }
    )
    embedding=np.array(response.embeddings[0].values)
    embedding=embedding/np.linalg.norm(embedding)
    return embedding.tolist()


# cosine_similarity() is a helper function in your embedding_service.py.
def cosine_similarity(embedding1, embedding2):
    vector1 = np.array(embedding1)
    vector2 = np.array(embedding2)
    # # Cosine Similarity measures the similarity between two vectors by comparing their directions using dot product and vector magnitudes.

    similarity = np.dot(vector1, vector2) / (
        np.linalg.norm(vector1) * np.linalg.norm(vector2)
    )

    return float(similarity)