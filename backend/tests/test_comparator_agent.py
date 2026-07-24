"""Tests for the Comparator Agent."""

import pytest
from backend.agents.comparator_agent import run_comparator_agent


def test_comparator_agent_returns_output():
    state = {
        "company_data": {},
        "company_json_short": {
            "Company Name": "Google",
            "Industry": "Technology",
            "Roles Offered": ["Software Engineer", "Data Scientist"],
        },
        "company_json_full": {
            "name": "Google",
            "compensation": "$150k",
        },
    }
    result = run_comparator_agent(state)
    agent_out = result["agent_outputs"]["comparator_agent"]
    assert "output" in agent_out
    assert "company_a" in agent_out
    assert "overall_score" in agent_out


def test_comparator_agent_comparison():
    state = {
        "company_data": {},
        "company_json_short": {},
        "company_json_full": {},
    }
    result = run_comparator_agent(state)
    agent_out = result["agent_outputs"]["comparator_agent"]
    assert "output" in agent_out


def test_comparator_agent_matrix_fields():
    state = {
        "company_data": {},
        "company_json_short": {
            "Company Name": "Microsoft",
            "Roles Offered": ["Software Engineer"],
        },
        "company_json_full": {},
    }
    result = run_comparator_agent(state)
    agent_out = result["agent_outputs"]["comparator_agent"]
    assert "company_a" in agent_out
    assert "company_b" in agent_out
    assert "culture" in agent_out
    assert "compensation" in agent_out


def test_comparator_agent_all_sections():
    state = {
        "company_data": {},
        "company_json_short": {
            "Company Name": "TestCorp",
            "Roles Offered": ["Engineer"],
        },
        "company_json_full": {},
    }
    result = run_comparator_agent(state)
    agent_out = result["agent_outputs"]["comparator_agent"]
    for key in ["company_a", "company_b", "culture", "compensation", "growth", "tech_stack", "hiring_process", "overall_score"]:
        assert key in agent_out
