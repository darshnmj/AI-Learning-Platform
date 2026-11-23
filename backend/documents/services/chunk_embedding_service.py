# uses that function from the chunk_embedding.py and saves the generated embedding into your DocumentChunk in PostgreSQL. 

# Yes, exactly. chunk_embedding_service.py was mainly our helper service for the manual shell test.
from documents.services.embedding_service import generate_embedding

def generate_and_save_chunk_embedding(chunk):
    embedding=generate_embedding(chunk.content)
    chunk.embedding=embedding
    chunk.save(update_fields=['embedding'])
    return chunk