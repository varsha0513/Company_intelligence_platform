"""Tests for the Company Research Agent."""

import pytest
from backend.agents.company_agent import run_company_agent


@pytest.fixture
def company_state():
    return {
        "company_data": {
            "company_id": "google",
            "name": "Google",
            "short_json": {
                "Company Name": "Google",
                "Industry": "Technology",
                "Location": "Mountain View, CA",
                "Culture": "Innovation-driven culture",
                "Tech Stack": "Go, Python, TensorFlow",
                "Roles Offered": ["Software Engineer", "Data Scientist"],
                "Hiring Process": "Resume → OA → Phone → On-site",
            },
            "full_json": {
                "name": "Google",
                "placements": ["2024: 12 students"],
                "compensation": "$150k",
            },
        },
        "company_json_short": {
            "Company Name": "Google",
            "Industry": "Technology",
            "Tech Stack": "Go, Python, TensorFlow",
        },
        "company_json_full": {
            "name": "Google",
            "placements": ["2024: 12 students"],
        },
        "query": "Tell me about Google",
    }


def test_company_agent_returns_output(company_state):
    result = run_company_agent(company_state)
    agent_out = result["agent_outputs"]["company_research_agent"]
    assert "output" in agent_out
    assert len(agent_out["output"]) > 0


def test_company_agent_contains_company_name(company_state):
    result = run_company_agent(company_state)
    output = result["agent_outputs"]["company_research_agent"]["output"]
    assert "Google" in output


def test_company_agent_includes_tech_stack(company_state):
    result = run_company_agent(company_state)
    output = result["agent_outputs"]["company_research_agent"]["output"]
    assert "Tech Stack" in output or "TensorFlow" in output


def test_company_agent_handles_empty_company():
    result = run_company_agent({"company_data": {}, "company_json_short": {}, "company_json_full": {}, "query": ""})
    agent_out = result["agent_outputs"]["company_research_agent"]
    assert "output" in agent_out


def test_company_agent_structured_fields(company_state):
    result = run_company_agent(company_state)
    agent_out = result["agent_outputs"]["company_research_agent"]
    assert "overview" in agent_out
    assert "culture" in agent_out
    assert "hiring" in agent_out
    assert "tech_stack" in agent_out
    assert "roles" in agent_out
