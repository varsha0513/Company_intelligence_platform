"""Tools for skill gap analysis, roadmaps, and learning resources."""

from typing import Optional

# Role → required skills mapping
ROLE_SKILLS: dict[str, list[str]] = {
    "Software Engineer": [
        "python", "java", "c++", "data structures", "algorithms", "sql",
        "system design", "git", "oop", "linux", "problem solving",
    ],
    "Data Scientist": [
        "python", "sql", "machine learning", "statistics", "pandas", "numpy",
        "data visualization", "deep learning", "nlp", "feature engineering",
    ],
    "Product Manager": [
        "agile", "scrum", "product strategy", "user research", "analytics",
        "a/b testing", "roadmapping", "stakeholder management", "sql",
    ],
    "DevOps Engineer": [
        "docker", "kubernetes", "aws", "azure", "ci/cd", "terraform",
        "linux", "python", "bash", "networking", "monitoring", "git",
    ],
    "Machine Learning Engineer": [
        "python", "machine learning", "deep learning", "tensorflow", "pytorch",
        "sql", "data structures", "algorithms", "docker", "mlops",
    ],
    "Frontend Developer": [
        "html", "css", "javascript", "typescript", "react", "redux",
        "git", "webpack", "rest", "responsive design", "browser devtools",
    ],
    "Backend Developer": [
        "python", "java", "node", "sql", "rest", "api", "git",
        "docker", "system design", "database design", "caching",
    ],
    "Full Stack Developer": [
        "html", "css", "javascript", "react", "node", "sql", "git",
        "rest", "docker", "python", "api", "system design",
    ],
    "Cloud Engineer": [
        "aws", "azure", "gcp", "docker", "kubernetes", "terraform",
        "linux", "networking", "python", "bash", "ci/cd",
    ],
    "Data Engineer": [
        "python", "sql", "spark", "kafka", "aws", "docker", "etl",
        "data modeling", "pandas", "numpy", "mongodb", "postgresql",
    ],
    "AI Engineer": [
        "python", "machine learning", "deep learning", "nlp", "computer vision",
        "tensorflow", "pytorch", "docker", "sql", "data structures",
    ],
    "Cybersecurity Analyst": [
        "networking", "linux", "python", "security tools", "risk assessment",
        "incident response", "vulnerability assessment", "firewalls",
    ],
    "QA Engineer": [
        "selenium", "cypress", "jest", "python", "java", "sql",
        "test automation", "api testing", "manual testing", "agile",
    ],
    "Mobile Developer": [
        "swift", "kotlin", "flutter", "react native", "java", "dart",
        "rest", "git", "firebase", "app architecture",
    ],
    "Systems Architect": [
        "system design", "microservices", "distributed systems", "cloud",
        "docker", "kubernetes", "python", "java", "sql", "caching",
        "load balancing", "design patterns", "leadership",
    ],
}


def get_required_skills_for_role(role: str) -> list[str]:
    """Get required skills for a given role."""
    for key, skills in ROLE_SKILLS.items():
        if role.lower() == key.lower():
            return skills
    return ROLE_SKILLS.get("Software Engineer", [])


def analyze_skill_gap(current_skills: list[str], required: list[str]) -> list[dict]:
    """Identify missing skills and return them with priority."""
    current_lower = [s.lower() for s in current_skills]
    missing = []

    for skill in required:
        if skill.lower() not in current_lower:
            priority = "high" if skill in {"python", "java", "sql", "data structures", "algorithms", "system design", "machine learning"} else "medium"
            missing.append({"skill": skill, "priority": priority})

    missing.sort(key=lambda x: {"high": 0, "medium": 1}[x["priority"]])
    return missing


def generate_skill_roadmap(gaps: list[dict], target_role: str) -> list[dict[str, str]]:
    """Generate a week-by-week learning roadmap for skill gaps."""
    roadmap = []
    weeks = ["Weeks 1-2", "Weeks 3-4", "Weeks 5-6", "Weeks 7-8"]

    for i, week in enumerate(weeks):
        if i < len(gaps):
            skill = gaps[i]["skill"]
            roadmap.append({
                "week": week,
                "focus": f"Master {skill.title()}",
                "skill": skill,
            })
        else:
            roadmap.append({
                "week": week,
                "focus": f"Practice with {target_role} mock interviews",
                "skill": "practice",
            })

    return roadmap


def get_skill_resources(gaps: list[dict]) -> list[dict[str, str]]:
    """Get learning resources for missing skills."""
    resources = []

    for gap in gaps[:3]:
        skill = gap["skill"]
        resources.append({
            "name": f"Learn {skill.title()}",
            "url": f"https://www.google.com/search?q=learn+{skill.replace(' ', '+')}",
            "description": f"Comprehensive guide to mastering {skill}",
        })

    return resources
