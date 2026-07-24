"""Test configuration — ensures the project root is on sys.path."""

import sys
from pathlib import Path

project_root = Path(__file__).resolve().parent.parent.parent
if str(project_root) not in sys.path:
    sys.path.insert(0, str(project_root))

import pytest
from typing import Any
from backend.models.state import AGENT_NAMES


@pytest.fixture
def sample_company_json() -> dict:
    return {
        "company_id": 1,
        "short_json": {
            "Company Name": "Google",
            "Industry": "Technology",
            "Location": "Mountain View, CA",
            "Culture": "Innovation-driven, collaborative environment.",
            "Tech Stack": "Go, Python, TensorFlow, Kubernetes, BigQuery",
            "Roles Offered": ["Software Engineer", "Data Scientist", "Product Manager"],
            "Hiring Process": "Resume → OA → Technical Phone → On-site (4-5 rounds)",
            "Strengths": "Market leader",
            "Weaknesses": "High competition",
        },
        "full_json": {
            "name": "Google",
            "industry": "Technology",
            "location": "Mountain View, CA",
            "placements": ["2024: 12 students placed (avg package: $150k)"],
            "compensation": "$130k - $200k base + RSUs",
            "growth": "Strong internal mobility",
        },
    }


@pytest.fixture
def sample_resume_text() -> str:
    return (
        "EDUCATION\n"
        "B.Tech in Computer Science, CGPA: 8.5\n\n"
        "SKILLS\n"
        "Python, Java, SQL, Machine Learning, Docker, AWS\n\n"
        "PROJECTS\n"
        "Built a recommendation system using collaborative filtering.\n"
        "Developed a real-time chat application with WebSockets.\n\n"
        "EXPERIENCE\n"
        "Software Engineer Intern at XYZ Corp — worked on backend APIs.\n\n"
        "CERTIFICATIONS\n"
        "AWS Certified Solutions Architect\n"
    )


@pytest.fixture
def sample_state(sample_company_json, sample_resume_text) -> dict[str, Any]:
    return {
        "query": "Tell me about Google and analyze my resume",
        "current_company": {"company_id": "google"},
        "company_data": sample_company_json,
        "company_json_short": sample_company_json.get("short_json", {}),
        "company_json_full": sample_company_json.get("full_json", {}),
        "resume_text": sample_resume_text,
        "resume_data": {"skills": ["python", "java", "sql", "machine learning", "docker", "aws"], "score": 78},
        "career_profile": {},
        "recommended_role": None,
        "messages": [],
        "agent_outputs": {},
        "active_agents": AGENT_NAMES,
        "execution_order": [],
        "execution_times": {},
        "log": [],
        "intent": "",
        "response_type": "chat",
        "consolidated": {},
        "reasoning": {},
        "validation_results": {},
        "confidence_score": {},
        "testing_results": {},
        "reflection": {},
        "reflection_loop_count": 0,
        "max_reflection_loops": 2,
        "response": "",
        "error": None,
    }
