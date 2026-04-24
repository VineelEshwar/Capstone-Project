"""
Resume parsing functionality - Simplified from scratch
"""
import PyPDF2
import docx
import re
from typing import Dict, List
from pathlib import Path

# Comprehensive skills database (keeping this as it works)
SKILLS_DATABASE = {
    "python": ["python", "py"], "java": ["java"], "javascript": ["javascript", "js"],
    "c++": ["c++", "cpp"], "react": ["react", "reactjs"], "node.js": ["node", "nodejs"],
    "sql": ["sql", "mysql", "postgresql"], "mongodb": ["mongodb", "mongo"],
    "machine learning": ["machine learning", "ml"], "data structures": ["data structures", "dsa"],
    "algorithms": ["algorithms"], "aws": ["aws"], "azure": ["azure"],
    "git": ["git", "github"], "docker": ["docker"], "kubernetes": ["kubernetes", "k8s"],
    "artificial intelligence": ["ai", "artificial intelligence"],
    "ui/ux": ["ui/ux", "ui", "ux"], "figma": ["figma"], "photoshop": ["photoshop"],
    "excel": ["excel"], "powerpoint": ["powerpoint", "ppt"],
    "leadership": ["leadership"], "communication": ["communication"],
    "project management": ["project management"], "agile": ["agile", "scrum"],
}


def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from PDF"""
    try:
        text = ""
        with open(file_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
        return text
    except:
        return ""


def extract_text_from_docx(file_path: str) -> str:
    """Extract text from DOCX"""
    try:
        doc = docx.Document(file_path)
        return "\n".join([para.text for para in doc.paragraphs])
    except:
        return ""


def extract_name(text: str) -> str:
    """Extract name - handles initials like 'B M Vineel Eshwar'"""
    lines = [l.strip() for l in text.split('\n')[:8] if l.strip()]
    
    for line in lines:
        # Skip lines with keywords
        if any(k in line.lower() for k in ['email', '@', 'phone', 'resume', 'cv', 'summary', 'http']):
            continue
        
        words = line.split()
        # Name can be 2-4 words (to handle initials like B M Vineel Eshwar)
        if 2 <= len(words) <= 4:
            # At least first word should be capitalized
            if words[0][0].isupper():
                # Should be mostly alphabetic (at least 70%)
                alpha_ratio = sum(c.isalpha() or c.isspace() for c in line) / max(len(line), 1)
                if alpha_ratio > 0.7:
                    # Should not be too long
                    if len(line) <= 50:
                        return line
    return ""


def extract_email(text: str) -> str:
    """Extract email"""
    match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', text)
    return match.group(0) if match else ""


def extract_phone(text: str) -> str:
    """Extract phone"""
    match = re.search(r'(\+91[\s\-]?)?[6-9]\d{9}', text)
    return match.group(0).strip() if match else ""


def extract_education(text: str) -> str:
    """Extract education - looks for EDUCATION section"""
    lines = text.split('\n')
    
    # Find EDUCATION section
    edu_idx = -1
    for i, line in enumerate(lines):
        if re.match(r'^\s*(education|academic)', line.strip(), re.I):
            edu_idx = i
            break
    
    if edu_idx == -1:
        return "Not specified"
    
    # Look at next lines for degree
    for line in lines[edu_idx+1:edu_idx+15]:
        line = line.strip()
        if not line or len(line) < 10:
            continue
        
        # Check for degree keywords
        if any(d in line.lower() for d in ['b.tech', 'btech', 'm.tech', 'bachelor', 'master', 'b.e', 'm.e']):
            # Clean: remove CGPA, year, dates
            clean = re.sub(r'cgpa.*', '', line, flags=re.I)
            clean = re.sub(r'\d{4}\s*-\s*\d{4}', '', clean)  # Date ranges
            clean = re.sub(r'\d{4}', '', clean)  # Single years
            clean = re.sub(r'\d+\.\d+', '', clean)  # Decimals
            clean = re.sub(r'\s+', ' ', clean).strip()
            clean = re.sub(r'[\-\s:]+$', '', clean).strip()
            
            if 10 <= len(clean) <= 120:
                return clean
    
    return "Not specified"


def extract_skills(text: str) -> List[str]:
    """Extract skills - looks for SKILLS section first"""
    found = set()
    
    # Try to find SKILLS section
    lines = text.split('\n')
    skill_idx = -1
    
    for i, line in enumerate(lines):
        if re.match(r'^\s*skills?\s*$', line.strip(), re.I):
            skill_idx = i
            break
    
    # If found, focus on that section (next 20 lines)
    if skill_idx >= 0:
        search_lines = lines[skill_idx:skill_idx+25]
        # Stop at next major section
        for i, line in enumerate(search_lines):
            if re.match(r'^\s*(project|experience|publication|achievement|education)', line.strip(), re.I):
                search_lines = search_lines[:i]
                break
        search_text = '\n'.join(search_lines).lower()
    else:
        # Fallback: search entire text
        search_text = text.lower()
    
    # Match skills from database
    for skill, variations in SKILLS_DATABASE.items():
        for var in variations:
            if re.search(r'\b' + re.escape(var) + r'\b', search_text):
                found.add(skill)
                break
    
    return list(found)


def parse_resume(file_path: str) -> Dict:
    """Main parsing function"""
    ext = Path(file_path).suffix.lower()
    
    if ext == '.pdf':
        text = extract_text_from_pdf(file_path)
    elif ext in ['.docx', '.doc']:
        text = extract_text_from_docx(file_path)
    else:
        return {"name": "", "email": "", "skills": [], "education": "Unsupported format"}
    
    return {
        "name": extract_name(text),
        "email": extract_email(text),
        "skills": extract_skills(text),
        "education": extract_education(text),
    }


def get_skills_by_sector(sector: str) -> List[str]:
    """Get skills for a sector - simplified"""
    return list(SKILLS_DATABASE.keys())  # Return all for now
