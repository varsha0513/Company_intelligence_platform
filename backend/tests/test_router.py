"""Tests for intent routing and agent mapping."""

import pytest
from backend.models.state import (
    INTENT_KEYWORDS,
    INTENT_AGENT_MAP,
    AGENT_NAMES,
    IntentType,
)


def test_all_intents_have_keywords():
    assert len(INTENT_KEYWORDS) >= 8  # At least 8 intent categories


def test_all_intents_have_agents():
    for intent in INTENT_KEYWORDS:
        assert intent in INTENT_AGENT_MAP, f"{intent} missing from agent map"


def test_agent_names_are_valid():
    for intent, agents in INTENT_AGENT_MAP.items():
        for agent in agents:
            assert agent in AGENT_NAMES, f"{agent} not in AGENT_NAMES"


def test_intent_keywords_match():
    query = "Tell me about this company's culture"
    matched = []
    for intent, keywords in INTENT_KEYWORDS.items():
        if any(kw in query.lower() for kw in keywords):
            matched.append(intent)
    assert "company_faq" in matched


def test_resume_keywords_detected():
    query = "Can you analyze my resume and suggest improvements"
    matched = []
    for intent, keywords in INTENT_KEYWORDS.items():
        if any(kw in query.lower() for kw in keywords):
            matched.append(intent)
    assert "resume_review" in matched or "resume_improvement" in matched


def test_compare_keywords_detected():
    query = "Compare Google versus Microsoft for placement"
    matched = []
    for intent, keywords in INTENT_KEYWORDS.items():
        if any(kw in query.lower() for kw in keywords):
            matched.append(intent)
    assert "company_comparison" in matched


def test_general_chat_catches_everything():
    query = "hello how are you"
    matched = []
    for intent, keywords in INTENT_KEYWORDS.items():
        if any(kw in query.lower() for kw in keywords):
            matched.append(intent)
    assert len(matched) == 0  # general_chat is the fallback
