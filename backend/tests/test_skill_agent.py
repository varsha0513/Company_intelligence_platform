"""Tests for the Skill Intelligence Agent."""

import pytest
from backend.agents.skill_agent import run_skill_agent


def test_skill_agent_returns_output():
    state = {
        "resume_data": {"skills": ["python", "sql", "git"]},
        "company_json_short": {},
        "recommended_role": {"title": "Software Engineer"},
    }
    result = run_skill_agent(state)
    agent_out = result["agent_outputs"]["skill_intelligence_agent"]
    assert "output" in agent_out
    assert len(agent_out["output"]) > 0


def test_skill_agent_detects_gaps():
    state = {
        "resume_data": {"skills": ["python"]},
        "company_json_short": {},
    }
    result = run_skill_agent(state)
    agent_out = result["agent_outputs"]["skill_intelligence_agent"]
    assert "missing_skills" in agent_out
    assert len(agent_out["missing_skills"]) > 0
    assert "java" in agent_out["missing_skills"]


def test_skill_agent_generates_roadmap():
    state = {
        "resume_data": {"skills": ["python"]},
        "company_json_short": {},
    }
    result = run_skill_agent(state)
    agent_out = result["agent_outputs"]["skill_intelligence_agent"]
    assert len(agent_out["roadmap"]) > 0


def test_skill_agent_no_gaps_for_complete_skills():
    state = {
        "resume_data": {
            "skills": [
                "python", "java", "c++", "data structures", "algorithms",
                "sql", "system design", "git", "oop", "linux", "problem solving",
            ]
        },
        "company_json_short": {},
    }
    result = run_skill_agent(state)
    agent_out = result["agent_outputs"]["skill_intelligence_agent"]
    assert len(agent_out["missing_skills"]) == 0


def test_skill_agent_resources():
    state = {
        "resume_data": {"skills": ["python"]},
        "company_json_short": {},
    }
    result = run_skill_agent(state)
    agent_out = result["agent_outputs"]["skill_intelligence_agent"]
    assert "resources" in agent_out
    assert len(agent_out["resources"]) > 0
