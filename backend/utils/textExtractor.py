# textExtractor.py - robust PDF/DOCX parsing utilities (stronger section/tech rejection)
import sys, json, re, argparse

try:
    import PyPDF2
except Exception:
    PyPDF2 = None
try:
    import docx
except Exception:
    docx = None
try:
    import pdfplumber
except Exception:
    pdfplumber = None
try:
    from pdf2image import convert_from_path
    from PIL import Image
    import pytesseract
    OCR_AVAILABLE = True
except Exception:
    OCR_AVAILABLE = False

# ---------- Patterns & token lists ----------
COMMON_NOISE = {
    'resume','curriculum','vitae','cv','contact','profile','objective',
    'address','linkedin','github','email','phone','mobile','summary','portfolio'
}
ROLE_COMPANY_TOKENS = {
    'engineer','developer','manager','director','student','intern','lead','coordinator','head','officer',
    'founder','consultant','freelancer','teacher','professor','assistant','volunteer','committee','team','dept',
    'department','college','university','club','tedx'
}
# tech tokens which indicate the line is a skills/tech stack line and NOT a name
TECH_TOKENS = {
    'html','css','javascript','js','react','vue','angular','node','express','django','flask',
    'mysql','mongodb','postgres','sql','aws','azure','gcp','docker','kubernetes','git','github',
    'tailwind','ejs','jwt','bcrypt','cloudinary','rest','api'
}
# common section headers that must never be returned as a name
SECTION_HEADERS = {
    'summary','profile','about','personal','contact','name','candidate','skills','experience','education','projects','certifications','extracurricular','achievements'
}

EMAIL_RE = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b')
PHONE_RE = re.compile(r'(\+?\d{1,3}[-.\s]?)?(?:\(?\d{2,4}\)?[-.\s]?)?\d{3,4}[-.\s]?\d{3,4}')
URL_RE   = re.compile(r'https?://\S+|www\.\S+')

# ---------- Extraction helpers ----------
def extract_from_pdf_pypdf2(file_path, debug=False):
    if PyPDF2 is None:
        return None, "PyPDF2 not installed"
    try:
        with open(file_path, 'rb') as f:
            reader = PyPDF2.PdfReader(f)
            pieces = []
            for page in reader.pages:
                try:
                    txt = page.extract_text()
                except Exception:
                    txt = None
                if txt:
                    pieces.append(txt)
            text = "\n".join(pieces)
            meta = {}
            try:
                meta_obj = getattr(reader, "metadata", None) or getattr(reader, "getDocumentInfo", lambda: None)()
                if meta_obj:
                    meta = {k: str(v) for k, v in dict(meta_obj).items()} if isinstance(meta_obj, dict) else {str(k): str(v) for k, v in meta_obj.items()}
            except Exception:
                meta = {}
            return text, {"method": "pypdf2", "meta": meta}
    except Exception as e:
        return None, f"PyPDF2 error: {e}"

def extract_from_pdf_pdfplumber(file_path, debug=False):
    if pdfplumber is None:
        return None, "pdfplumber not installed"
    try:
        texts = []
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                txt = page.extract_text()
                if txt:
                    texts.append(txt)
        text = "\n".join(texts)
        return text, {"method": "pdfplumber"}
    except Exception as e:
        return None, f"pdfplumber error: {e}"

def extract_from_pdf_ocr(file_path, maxpages=5, debug=False):
    if not OCR_AVAILABLE:
        return None, "OCR dependencies not installed (pdf2image, pillow, pytesseract)"
    try:
        pages = convert_from_path(file_path, dpi=200, first_page=1, last_page=min(5, maxpages))
        texts = []
        for i, pil_img in enumerate(pages):
            txt = pytesseract.image_to_string(pil_img)
            if txt:
                texts.append(txt)
        text = "\n".join(texts)
        return text, {"method": "ocr", "pages_ocrd": len(texts)}
    except Exception as e:
        return None, f"OCR error: {e}"

def extract_from_docx(file_path):
    if docx is None:
        return f"Error: python-docx not installed"
    try:
        d = docx.Document(file_path)
        paragraphs = [p.text for p in d.paragraphs if p.text]
        return "\n".join(paragraphs)
    except Exception as e:
        return f"Error extracting DOCX: {e}"

# ---------- Simple field extraction ----------
def extract_email(text):
    if not text:
        return None
    m = EMAIL_RE.search(text)
    return m.group(0).strip() if m else None

def extract_phone(text):
    if not text:
        return None
    m = PHONE_RE.search(text)
    return m.group(0).strip() if m else None

def normalize_phone(phone):
    if not phone:
        return None
    plus = '+' if phone.strip().startswith('+') else ''
    digits = re.sub(r'\D', '', phone)
    if len(digits) < 7:
        return None
    return plus + digits

# ---------- Name heuristics (refined) ----------
def _clean_candidate(s):
    s = re.sub(r'[_\.\-]+', ' ', s)
    s = re.sub(r'\d+', '', s)
    s = s.strip()
    s = re.sub(r'\s{2,}', ' ', s)
    parts = [p for p in s.split() if p]
    return " ".join(p.capitalize() for p in parts)

def _contains_role_or_company_token(line):
    low = line.lower()
    return any(tok in low for tok in ROLE_COMPANY_TOKENS)

def _contains_tech_token(line):
    low = line.lower()
    return any(tok in low for tok in TECH_TOKENS)

def _is_section_header(line):
    if not line: return False
    low = re.sub(r'[^a-z0-9\s]','', line.lower())
    return low.strip() in SECTION_HEADERS

def _score_name_candidate(line):
    if not line or len(line.strip()) < 2 or len(line) > 100:
        return 0
    # reject if clearly a section header, tech/skill line, or role/company line
    if _is_section_header(line) or _contains_tech_token(line) or _contains_role_or_company_token(line):
        return 0
    if EMAIL_RE.search(line) or URL_RE.search(line) or PHONE_RE.search(line):
        return 0
    # reject lines with colon (except explicit 'Name:')
    if ':' in line and not re.match(r'(?i)^(name|full name)\s*[:\-]', line.strip()):
        return 0
    words = re.findall(r"[A-Za-z']+", line)
    if not 1 <= len(words) <= 5:
        return 0
    lower = line.lower()
    if any(tok in lower for tok in COMMON_NOISE):
        return 0
    caps = sum(1 for w in words if w and (w[0].isupper() or w.isupper()))
    if caps == 0:
        return 0
    score = caps * 10
    if all(w.isupper() for w in words):
        score -= 5
    if any(len(w) <= 1 for w in words):
        score -= 3
    if 2 <= len(words) <= 4:
        score += 7
    return score

def _looks_like_name_line(line):
    if not line:
        return False
    line = line.strip()
    if len(line) < 3 or len(line) > 80:
        return False
    if EMAIL_RE.search(line) or URL_RE.search(line) or PHONE_RE.search(line):
        return False
    if _contains_tech_token(line) or _contains_role_or_company_token(line):
        return False
    if ':' in line and not re.match(r'(?i)^(name|full name)\s*[:\-]', line):
        return False
    words = re.findall(r"[A-Za-z']+", line)
    if not 1 <= len(words) <= 4:
        return False
    title_count = sum(1 for w in words if w[0].isupper())
    return title_count >= 1

# Heading tokens to check (if found, prefer next non-empty line)
_HEADING_TOKENS = ['summary', 'profile', 'about', 'personal', 'contact', 'name', 'candidate']

def extract_name_strong(text, email=None, debug=False):
    """
    Strong name extractor with an absolute-first rule:
    - If we find a SUMMARY/PROFILE/CONTACT/ABOUT heading followed by a short TitleCase line,
      return that as the name immediately.
    - Otherwise fall back to the prior heuristics.
    """
    if not text:
        return None

    # Normalize line endings and split
    lines = [l.rstrip() for l in text.replace('\r\n', '\n').replace('\r', '\n').split('\n')]
    nonempty = [l.strip() for l in lines if l.strip()]

    # Names normally appear at the top; prefer a plausible leading name over
    # similarly formatted headings found later in education or experience.
    for line in nonempty[:5]:
        words = re.findall(r"[A-Za-z']+", line)
        if 2 <= len(words) <= 4 and _score_name_candidate(line) > 0:
            return _clean_candidate(line)

    # 0) Absolute-first rule: heading token followed by short TitleCase name on next non-empty line.
    heading_regex = re.compile(r'(?i)\b(?:summary|profile|about|personal|contact)\b')
    # Walk through raw lines (not lowercased) and find heading occurrences, even if glued to previous word.
    for i, raw in enumerate(lines):
        if heading_regex.search(raw):
            # find next non-empty line after index i
            j = i + 1
            while j < len(lines) and not lines[j].strip():
                j += 1
            if j < len(lines):
                candidate = lines[j].strip()
                # require 2-4 words, each starting with uppercase letter (TitleCase)
                words = re.findall(r"[A-Za-z']+", candidate)
                if 2 <= len(words) <= 4 and all(w[0].isupper() for w in words if len(w) > 0):
                    clean = _clean_candidate(candidate)
                    if _score_name_candidate(clean) > 0:
                        if debug: print("DEBUG: name from heading-next-line (absolute rule):", clean, file=sys.stderr)
                        return clean
            # also check inline after heading if in same line e.g. "SUMMARY: Abhay Patange"
            m2 = re.search(r'(?i)(?:summary|profile|about|personal|contact)\s*[:\-]\s*(.+)$', raw)
            if m2:
                candidate = m2.group(1).strip()
                words = re.findall(r"[A-Za-z']+", candidate)
                if 2 <= len(words) <= 4 and all(w[0].isupper() for w in words if len(w) > 0):
                    clean = _clean_candidate(candidate)
                    if _score_name_candidate(clean) > 0:
                        if debug: print("DEBUG: name from heading-inline (absolute rule):", clean, file=sys.stderr)
                        return clean
    # If absolute-first rule didn't return, proceed with the previous logic:
    # 1) explicit 'Name:' label
    for line in nonempty[:80]:
        m = re.search(r'(?i)^(?:name|full name)\s*[:\-]\s*(.+)$', line.strip())
        if m:
            cand = _clean_candidate(m.group(1))
            if cand and _score_name_candidate(cand) > 0:
                if debug: print("DEBUG: name from label:", cand, file=sys.stderr)
                return cand

    # 2) Heading-based fallback (we already tried absolute next-line; this is softer)
    for idx, line in enumerate(nonempty[:120]):
        low = line.lower()
        if any(tok == low or (tok in low and len(low.split()) <= 3) for tok in _HEADING_TOKENS):
            if idx + 1 < len(nonempty):
                next_line = nonempty[idx + 1].strip()
                if _looks_like_name_line(next_line):
                    cand = _clean_candidate(next_line)
                    if _score_name_candidate(cand) > 0:
                        if debug: print("DEBUG: name from heading next-line (fallback):", cand, file=sys.stderr)
                        return cand

    # 3) Top candidates
    candidates = []
    for line in nonempty[:30]:
        if EMAIL_RE.search(line) or PHONE_RE.search(line) or URL_RE.search(line):
            continue
        if ',' in line and _contains_role_or_company_token(line):
            continue
        score = _score_name_candidate(line)
        if score > 0:
            candidates.append((line, score))
    if candidates:
        candidates.sort(key=lambda x: -x[1])
        best = _clean_candidate(candidates[0][0])
        if debug: print("DEBUG: name from top candidates:", best, file=sys.stderr)
        return best

    # 4) email local-part fallback
    if not email:
        email = extract_email(text)
    if email:
        local = email.split('@')[0]
        local = re.sub(r'(info|contact|resume|cv|mail|mailme)\d*', '', local, flags=re.I)
        local = re.sub(r'[_\.\-]+', ' ', local)
        local = re.sub(r'\d+', '', local).strip()
        cand = _clean_candidate(local)
        if _score_name_candidate(cand) > 0:
            if debug: print("DEBUG: name from email local:", cand, file=sys.stderr)
            return cand

    # 5) regex anywhere
    m = re.search(r'\b([A-Z][a-z]{1,}\s+[A-Z][a-z]{1,}(?:\s+[A-Z][a-z]{1,})?)\b', text)
    if m:
        cand = _clean_candidate(m.group(1))
        if _score_name_candidate(cand) > 0:
            if debug: print("DEBUG: name from anywhere regex:", cand, file=sys.stderr)
            return cand

    return None

# ---------- Sections ----------
def extract_sections(text):
    sections = {'skills': '', 'experience': '', 'education': '', 'projects': ''}
    if not text:
        return sections
    cur = None
    for line in text.splitlines():
        low = line.lower().strip()
        if any(k in low for k in ['skill', 'technical skill', 'core competency', 'core competenc']):
            cur = 'skills'
            continue
        if any(k in low for k in ['experience', 'work history', 'employment', 'professional experience']):
            cur = 'experience'
            continue
        if any(k in low for k in ['education', 'academic', 'qualification', 'academic qualification']):
            cur = 'education'
            continue
        if any(k in low for k in ['project', 'personal project', 'projects']):
            cur = 'projects'
            continue
        if cur and line.strip():
            sections[cur] += line.strip() + "\n"
    return sections

# ---------- Main CLI ----------
def main():
    ap = argparse.ArgumentParser(description="Extract text & fields from PDF/DOCX resumes")
    ap.add_argument("file", help="path to file (.pdf or .docx)")
    ap.add_argument("--ocr", action="store_true", help="enable OCR fallback (requires dependencies)")
    ap.add_argument("--debug", action="store_true", help="print debug info to stderr and include debug metadata in output")
    args = ap.parse_args()

    file_path = args.file
    debug = args.debug
    ocr_enabled = args.ocr

    text = None
    debug_meta = {}

    if file_path.lower().endswith('.pdf'):
        text, meta = extract_from_pdf_pypdf2(file_path, debug=debug)
        debug_meta['first_try'] = meta
        if (not text or len(text.strip()) < 20) and pdfplumber is not None:
            t2, meta2 = extract_from_pdf_pdfplumber(file_path, debug=debug)
            debug_meta['pdfplumber'] = meta2
            if t2 and len(t2.strip()) > len(text or ""):
                text = t2
        if (not text or len(text.strip()) < 20) and ocr_enabled:
            t3, meta3 = extract_from_pdf_ocr(file_path, debug=debug)
            debug_meta['ocr'] = meta3
            if t3 and len(t3.strip()) > len(text or ""):
                text = t3

    elif file_path.lower().endswith('.docx'):
        text = extract_from_docx(file_path)
    else:
        print(json.dumps({"error": "Unsupported file format"}))
        sys.exit(1)

    if not text or len(text.strip()) == 0:
        out = {"error": "No text extracted", "debug": debug_meta}
        print(json.dumps(out, ensure_ascii=False))
        sys.exit(0)

    top_lines = [l.strip() for l in text.splitlines() if l.strip()][:30]
    email = extract_email(text)
    phone_raw = extract_phone(text)
    phone_norm = normalize_phone(phone_raw)
    name = extract_name_strong(text, email=email, debug=debug)

    sections = extract_sections(text)

    result = {
        "text": text,
        "name": name,
        "email": email,
        "phone": phone_raw,
        "phone_normalized": phone_norm,
        "sections": sections
    }
    if debug:
        result['_debug_top_lines'] = top_lines[:20]
        result['_debug_meta'] = debug_meta

    print(json.dumps(result, ensure_ascii=False))

if __name__ == "__main__":
    main()
