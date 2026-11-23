from documents.models import DocumentChunk
from documents.services.embedding_service import generate_embedding
from pgvector.django import CosineDistance

def search_similar_chunks(query,top_k=5):
    query_embedding=generate_embedding(query)

    chunk=DocumentChunk.objects.filter(
        embedding__isnull=False
    ).annotate(
        distance=CosineDistance('embedding',query_embedding)
    ).order_by('distance')[:top_k]

    return chunk