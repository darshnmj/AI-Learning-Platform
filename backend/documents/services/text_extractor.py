# import fitz coz it is depected they say gives warning
import pymupdf

def extract_pdf_text(file_path):
    try:
        extracted_text=''
        with pymupdf.open(file_path) as pdf:
            for page in pdf:
                extracted_text += page.get_text()+'\n'
                
        return extracted_text.strip()

    except pymupdf.FileDataError:
        raise ValueError('Invalid or corrupted PDF file.')