# import fitz coz it is depected they say gives warning
import pymupdf
from PIL import Image
import pytesseract
import io
from docx import Document as docxDocument
from pptx import Presentation
from openpyxl import load_workbook


def extract_pdf_text(file_path):
    try:
        extracted_text=''
        with pymupdf.open(file_path) as pdf:
            for page in pdf:
                page_text=page.get_text().strip()
                
                if page_text:
                    extracted_text+=page_text + '\n'
                else:
                    page_text=extract_scanned_pdf_text(page)
                    extracted_text+=page_text + '\n'

                
        return extracted_text.strip()

    except pymupdf.FileDataError:
        raise ValueError('Invalid or corrupted PDF file.')

# Previously, OCR worked only when the entire PDF had no selectable text.
# Now, each page is checked individually, so scanned pages in mixed PDFs are also processed using OCR.
    
def extract_image_text(file_path):
    extracted_text=""
    image=Image.open(file_path)
    extracted_text+=pytesseract.image_to_string(
        image,lang='eng'
    )
    return extracted_text.strip()

# def extract_scanned_pdf_text(file_path):
#     extracted_text=''
#     with pymupdf.open(file_path) as pdf:
#         for page in pdf:
#             pix=page.get_pixmap(
#                 dpi=300,
#             )
#                 # colorspace=pymupdf.csRGB,
#                 # alpha=False
#             # image=Image.frombytes(
#             #     'RBG',
#             #     [pix.width,pix.height],
#             #     pix.samples
#             # )
#             image = Image.open(
#                 io.BytesIO(pix.tobytes("png"))
#             )
#             extracted_text+=pytesseract.image_to_string(
#                 image,lang='eng'
#             )+'\n'
    
#     return extracted_text

def extract_scanned_pdf_text(page):
    pix = page.get_pixmap(dpi=300)

    image = Image.open(
        io.BytesIO(pix.tobytes("png"))
    )

    extracted_text = pytesseract.image_to_string(
        image, lang='eng'
    )

    return extracted_text
        
def extract_docx_text(file_path):
    document=docxDocument(file_path)
    extracted_text=''
    for paragraph in document.paragraphs:
        extracted_text += paragraph.text + '\n'
    
    return extracted_text.strip()


def extract_txt_text(file_path):
    with open(file_path,'r',encoding='utf-8') as file:
        extracted_text=file.read()
    
    return extracted_text

def extract_pptx_text(file_path):
    presentation=Presentation(file_path)

    extracted_text=''
    for slide in presentation.slides:
        for shape in slide.shapes:
            if shape.has_text_frame:
                extracted_text += shape.text + '\n'
    
    return extracted_text.strip()

def extract_xlsx_text(file_path):
    workbook=load_workbook(file_path,data_only=True)
    
    extracted_text=''
    for sheet in workbook.worksheets:
        extracted_text += f"\n{sheet.title}\n"
        for row in sheet.iter_rows(values_only=True):
            row_text=" ".join(
                str(cell) for cell in row if cell is not None
            )
            if row_text:
                extracted_text+=row_text+'\n'
    
    return extracted_text.strip()

        