"""Tests for the Interview Journey Agent."""

import pytest
from backend.agents.interview_agent import run_interview_agent


def test_interview_agent_returns_output():
    state = {
        "company_data": {},
        "company_json_short": {
            "Company Name": "Google",
            "target_role": "Software Engineer",
            "Hiring Process": "Resume → OA → Phone → On-site",
        },
        "resume_text": "Python, Java, SQL experience",
    }
    result = run_interview_agent(state)
    agent_out = result["agent_outputs"]["interview_journey_agent"]
    assert "output" in agent_out
    assert "rounds" in agent_out
    assert "total_duration_minutes" in agent_out


def test_interview_agent_difficulty():
    state = {
        "company_data": {},
        "company_json_short": {
            "Company Name": "Google",
            "target_role": "Software Engineer",
        },
        "resume_text": "",
    }
    result = run_interview_agent(state)
    agent_out = result["agent_outputs"]["interview_journey_agent"]
    assert "rounds" in agent_out
    assert len(agent_out["rounds"]) > 0


def test_interview_agent_questions():
    state = {
        "company_data": {},
        "company_json_short": {
            "Company Name": "Google",
            "target_role": "Software Engineer",
        },
        "resume_text": "",
    }
    result = run_interview_agent(state)
    faqs = result["agent_outputs"]["interview_journey_agent"]["faqs"]
    assert isinstance(faqs, list)
    assert len(faqs) > 0
    for faq in faqs:
        assert "q" in faq
        assert "a" in faq


def test_interview_agent_passing_probability():
    state = {
        "company_data": {},
        "company_json_short": {
            "Company Name": "Microsoft",
            "target_role": "Software Engineer",
        },
        "resume_text": "Python, Java, SQL, Docker, AWS, React, Django, PostgreSQL",
    }
    result = run_interview_agent(state)
    agent_out = result["agent_outputs"]["interview_journey_agent"]
    assert "skill_gaps" in agent_out
    assert "preparation_topics" in agent_out


def test_interview_agent_tips():
    state = {
        "company_data": {},
        "company_json_short": {},
        "resume_text": "",
    }
    result = run_interview_agent(state)
    mistakes = result["agent_outputs"]["interview_journey_agent"]["common_mistakes"]
    assert isinstance(mistakes, list)
    assert len(mistakes) > 0
