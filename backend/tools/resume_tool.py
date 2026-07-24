"""Tools for resume parsing, scoring, and improvement suggestions."""

import re

SKILL_KEYWORDS = [
    "python", "java", "javascript", "typescript", "react", "angular", "vue",
    "node", "express", "django", "flask", "spring", "go", "rust", "c++", "c#",
    "sql", "mongodb", "postgresql", "mysql", "redis", "aws", "azure", "gcp",
    "docker", "kubernetes", "terraform", "git", "ci/cd", "machine learning",
    "deep learning", "nlp", "computer vision", "tensorflow", "pytorch",
    "scikit-learn", "pandas", "numpy", "spark", "hadoop", "kafka", "rabbitmq",
    "graphql", "rest", "api", "microservices", "linux", "agile", "scrum",
    "data structures", "algorithms", "oop", "design patterns", "system design",
    "html", "css", "sass", "webpack", "babel", "redux", "tailwind", "bootstrap",
    "figma", "photoshop", "illustrator", "blender", "unity", "unreal",
    "swift", "kotlin", "flutter", "react native", "dart",
    "tableau", "power bi", "excel", "r", "matlab", "julia",
    "selenium", "cypress", "jest", "mocha", "chai", "junit",
    "nginx", "apache", "iis", "tomcat", "jboss",
    "networking", "tcp/ip", "dns", "http", "load balancing", "caching",
]


def extract_skills_from_text(text: str) -> list[str]:
    """Extract known skill keywords from resume text."""
    if not text:
        return []
    text_lower = text.lower()
    found = set()
    for skill in SKILL_KEYWORDS:
        if skill in text_lower:
            found.add(skill)
    return sorted(found)


def score_resume(text: str) -> dict:
    """Score a resume on a 0-100 scale."""
    if not text:
        return {"score": 0, "word_count": 0}

    word_count = len(text.split())
    skills = extract_skills_from_text(text)

    score = 0
    # Word count quality
    if 200 <= word_count <= 800:
        score += 30
    elif word_count > 100:
        score += 15

    # Skills diversity
    skill_count = len(skills)
    score += min(skill_count * 5, 30)

    # Has email
    if re.search(r'\b[\w.+-]+@[\w-]+\.[\w.-]+\b', text):
        score += 10

    # Has phone
    if re.search(r'\b\d{10}\b', text) or re.search(r'\+?\d[\d\s-]{7,}\d', text):
        score += 5

    # Has education section
    if re.search(r'\b(education|b\.tech|bachelor|master|phd|b.e|m\.tech)\b', text.lower()):
        score += 10

    # Has experience section
    if re.search(r'\b(experience|work|internship|project)\b', text.lower()):
        score += 10

    # Linkedin / GitHub
    if re.search(r'\b(linkedin|github)\b', text.lower()):
        score += 5

    return {"score": min(score, 100), "word_count": word_count}


def analyze_resume_structure(text: str) -> dict:
    """Analyze resume structure."""
    sections = []
    if re.search(r'\b(education|b\.tech|bachelor|master)\b', text.lower()):
        sections.append("Education")
    if re.search(r'\b(experience|work|internship)\b', text.lower()):
        sections.append("Experience")
    if re.search(r'\b(project)\b', text.lower()):
        sections.append("Projects")
    if re.search(r'\b(skill|technical)\b', text.lower()):
        sections.append("Skills")
    if re.search(r'\b(certif|cours|training)\b', text.lower()):
        sections.append("Certifications")

    return {
        "sections": sections,
        "summary": f"Contains {len(sections)} sections: {', '.join(sections)}" if sections else "Basic structure, add more sections",
        "completeness": len(sections) / 5 * 100,
    }


def extract_experience_years(text: str) -> int:
    """Estimate years of experience from resume text."""
    if not text:
        return 0
    # Look for patterns like "X years of experience"
    patterns = [
        r'(\d+)\s*\+?\s*years?\s*(?:of\s+)?experience',
        r'experience\s*(?:of\s+)?(\d+)\s*\+?\s*years?',
        r'(\d+)\s*yr\s*(?:of\s+)?exp',
    ]
    for pattern in patterns:
        match = re.search(pattern, text.lower())
        if match:
            return int(match.group(1))

    # Count internship mentions
    internships = len(re.findall(r'\binternship\b', text.lower()))
    if internships > 0:
        return max(1, internships)

    return 0


def get_resume_improvement_suggestions(text: str) -> list[str]:
    """Generate improvement suggestions for a resume."""
    suggestions = []
    text_lower = text.lower()
    word_count = len(text.split())

    if word_count < 200:
        suggestions.append("Your resume is too short. Aim for 300-600 words with detailed descriptions.")
    elif word_count > 800:
        suggestions.append("Your resume is too long. Keep it concise, ideally under 600 words.")

    if not re.search(r'\b\d+\s*\+?\s*years?\s', text_lower) and not re.search(r'\b(experience|internship)\b', text_lower):
        suggestions.append("Add work or internship experience with quantifiable achievements.")

    if not re.search(r'\b(achievement|accomplish|improved|increased|reduced|developed|led|managed)\b', text_lower):
        suggestions.append("Use strong action verbs (developed, led, improved, etc.) to describe achievements.")

    skills = extract_skills_from_text(text)
    if len(skills) < 4:
        suggestions.append("Add more technical skills. Include programming languages, frameworks, and tools.")

    if not re.search(r'\b(github|linkedin)\b', text_lower):
        suggestions.append("Add GitHub and LinkedIn profile links to showcase your work.")

    return suggestions
