
from documents.models import DocumentChunk
from documents.services.embedding_service import generate_embedding

def split_text_into_chunks(text,chunk_size=1000,overlap=200):
    chunks=[]
    start=0
    
    while start<len(text):
        end=start+chunk_size
        chunk=text[start:end]
        chunks.append(chunk)
        
        start=end-overlap
    
    return chunks

def create_document_chunk(document):
    # Add a check for empty text before processing:
    if not document.extracted_text.strip():
        return 0
    
    DocumentChunk.objects.filter(document=document).delete()
    
    document_chunk=[]
    chunks=split_text_into_chunks(document.extracted_text)
    for index,content in enumerate(chunks):
        embedding=generate_embedding(content)
        document_chunk.append(
            DocumentChunk(
                document=document,
                content=content,
                chunk_index=index,
                embedding=embedding
            )
        )
    
    DocumentChunk.objects.bulk_create(document_chunk)
    return len(document_chunk)