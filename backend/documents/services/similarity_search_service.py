from documents.models import DocumentChunk
from documents.services.embedding_service import generate_embedding
from pgvector.django import CosineDistance


# CosineDistance() — the pgvector function we're currently using inside similarity_search_service.py to retrieve similar chunks directly from PostgreSQL.
def search_similar_chunks(query,user,top_k=5):
    query_embedding=generate_embedding(query)

    chunk=DocumentChunk.objects.filter(
        document__user=user,
        embedding__isnull=False
    ).annotate(
        distance=CosineDistance('embedding',query_embedding)
    ).order_by('distance')[:top_k]

    return chunk


