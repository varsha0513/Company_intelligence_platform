"""Tests for the Resume Analysis Agent."""

import pytest
from backend.agents.resume_agent import run_resume_agent


SAMPLE_RESUME = """
John Doe
john@email.com | +1234567890 | github.com/johndoe

EDUCATION
B.Tech Computer Science, ABC University (2021-2025)

EXPERIENCE
Software Intern at XYZ Corp (2024)
- Developed REST APIs using Python and Django
- Worked with PostgreSQL and Redis

SKILLS
Python, Java, JavaScript, React, SQL, Docker, Git, AWS

PROJECTS
- E-commerce platform using React and Node.js
- ML model for sentiment analysis using TensorFlow

ACHIEVEMENTS
- ACM ICPC regional finalist
- Published paper on distributed systems
"""


def test_resume_agent_returns_output():
    state = {"resume_text": SAMPLE_RESUME}
    result = run_resume_agent(state)
    agent_out = result["agent_outputs"]["resume_research_agent"]
    assert "output" in agent_out
    assert "score" in agent_out


def test_resume_agent_scores_resume():
    state = {"resume_text": SAMPLE_RESUME}
    result = run_resume_agent(state)
    score = result["agent_outputs"]["resume_research_agent"]["score"]
    assert 0 <= score <= 100
    assert score > 50  # Should score well with good resume


def test_resume_agent_extracts_skills():
    state = {"resume_text": SAMPLE_RESUME}
    result = run_resume_agent(state)
    skills = result["agent_outputs"]["resume_research_agent"]["skills"]
    assert "python" in skills
    assert "react" in skills
    assert "docker" in skills


def test_resume_agent_handles_empty():
    result = run_resume_agent({"resume_text": ""})
    agent_out = result["agent_outputs"]["resume_research_agent"]
    assert agent_out["score"] == 0


def test_resume_agent_has_suggestions():
    state = {"resume_text": SAMPLE_RESUME}
    result = run_resume_agent(state)
    suggestions = result["agent_outputs"]["resume_research_agent"]["suggestions"]
    assert isinstance(suggestions, list)
