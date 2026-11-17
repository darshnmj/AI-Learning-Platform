
from documents.models import DocumentChunk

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
    DocumentChunk.objects.filter(document=document).delete()
    
    document_chunk=[]
    chunks=split_text_into_chunks(document.extracted_text)
    for index,content in enumerate(chunks):
        document_chunk.append(
            DocumentChunk(
                document=document,
                content=content,
                chunk_index=index
            )
        )
    
    DocumentChunk.objects.bulk_create(document_chunk)
    return len(document_chunk)