# textExtractor.py - PDF/DOCX parsing utilities
import sys
import json
import PyPDF2
import docx
import re

def extract_from_pdf(file_path):
    """Extract text from PDF file"""
    try:
        with open(file_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            text = ""
            for page in pdf_reader.pages:
                text += page.extract_text()
            return text
    except Exception as e:
        return f"Error extracting PDF: {str(e)}"

def extract_from_docx(file_path):
    """Extract text from DOCX file"""
    try:
        doc = docx.Document(file_path)
        text = ""
        for paragraph in doc.paragraphs:
            text += paragraph.text + "\n"
        return text
    except Exception as e:
        return f"Error extracting DOCX: {str(e)}"

def extract_email(text):
    """Extract email using regex"""
    email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    emails = re.findall(email_pattern, text)
    return emails[0] if emails else None

def extract_phone(text):
    """Extract phone number using regex"""
    phone_pattern = r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'
    phones = re.findall(phone_pattern, text)
    return phones[0] if phones else None

def extract_sections(text):
    """Extract different sections from resume"""
    sections = {
        'skills': '',
        'experience': '',
        'education': '',
        'projects': ''
    }
    
    lines = text.split('\n')
    current_section = None
    
    for line in lines:
        line_lower = line.lower().strip()
        
        # Detect section headers
        if any(keyword in line_lower for keyword in ['skill', 'technical skill', 'core competenc']):
            current_section = 'skills'
        elif any(keyword in line_lower for keyword in ['experience', 'work history', 'employment']):
            current_section = 'experience'
        elif any(keyword in line_lower for keyword in ['education', 'academic', 'qualification']):
            current_section = 'education'
        elif any(keyword in line_lower for keyword in ['project', 'personal project']):
            current_section = 'projects'
        elif current_section and line.strip():
            sections[current_section] += line + "\n"
    
    return sections

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No file path provided"}))
        sys.exit(1)
    
    file_path = sys.argv[1]
    
    # Determine file type and extract text
    if file_path.endswith('.pdf'):
        text = extract_from_pdf(file_path)
    elif file_path.endswith('.docx'):
        text = extract_from_docx(file_path)
    else:
        print(json.dumps({"error": "Unsupported file format"}))
        sys.exit(1)
    
    # Extract structured information
    email = extract_email(text)
    phone = extract_phone(text)
    sections = extract_sections(text)
    
    # Prepare result
    result = {
        "text": text,
        "email": email,
        "phone": phone,
        "sections": sections
    }
    
    # Output as JSON
    print(json.dumps(result))

if __name__ == "__main__":
    main()