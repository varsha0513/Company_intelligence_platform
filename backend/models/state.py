"""Strongly-typed state model for the LangGraph agent pipeline."""

from typing import Optional, Any, Literal, Annotated
from langgraph.graph import MessagesState


def _merge_dicts(a: dict, b: dict) -> dict:
    return {**a, **b}


def _merge_lists_unique(a: list, b: list) -> list:
    seen = set()
    result = []
    for item in a + b:
        key = item if isinstance(item, str) else id(item)
        if key not in seen:
            seen.add(key)
            result.append(item)
    return result


class GlobalContext(MessagesState):
    messages: list[dict] = []

    # Company A (primary)
    current_company: Optional[dict] = None
    company_data: Optional[dict] = None
    company_json_short: Optional[dict] = None
    company_json_full: Optional[dict] = None

    # Company B (for cross-company comparison)
    company_b_data: Optional[dict] = None
    company_b_json_short: Optional[dict] = None
    company_b_json_full: Optional[dict] = None

    # Resume
    resume_data: Optional[dict] = None
    resume_analysis: Optional[dict] = None
    resume_text: str = ""

    # Career
    career_profile: Optional[dict] = None
    recommended_role: Optional[dict] = None
    role_match: Optional[dict] = None

    # Skills
    skill_roadmap: Optional[dict] = None
    skill_gaps: Optional[list] = None

    # Interview
    interview_journey: Optional[dict] = None

    # Comparison
    comparison_data: Optional[dict] = None

    # Decision Matrix
    decision_matrix: Optional[dict] = None

    # Conversation history (loaded by memory_node)
    conversation_history: list[dict] = []

    # Additional frontend-provided context
    recommended_role: Optional[dict] = None
    interview_stage: Optional[dict] = None
    skills_list: list[str] = []

    # Intent
    intent: str = ""
    active_agents: list[str] = []
    response_type: str = "chat"

    # Agent outputs — Annotated for parallel concurrent writes
    agent_outputs: Annotated[dict[str, Any], _merge_dicts] = {}

    # Consolidated agent outputs
    consolidated: Optional[dict] = None

    # LLM-powered reasoning output
    reasoning: Optional[dict] = None

    # Validation
    validation_results: Optional[dict] = None
    confidence_score: Optional[dict] = None

    # Testing
    testing_results: Optional[dict] = None

    # Reflection
    reflection: Optional[dict] = None
    reflection_loop_count: int = 0
    max_reflection_loops: int = 2

    # Execution tracking
    execution_order: Annotated[list[str], _merge_lists_unique] = []
    execution_times: Annotated[dict[str, float], _merge_dicts] = {}
    log: Annotated[list[dict], _merge_lists_unique] = []

    # Response
    response: str = ""
    error: Optional[str] = None


IntentType = Literal[
    "company_faq",
    "resume_review",
    "interview_preparation",
    "role_recommendation",
    "skill_gap_analysis",
    "company_comparison",
    "roadmap",
    "resume_improvement",
    "career_guidance",
    "general_chat",
]

AGENT_NAMES = [
    "company_research_agent",
    "resume_research_agent",
    "skill_intelligence_agent",
    "interview_journey_agent",
    "comparator_agent",
    "career_agent",
    "decision_agent",
]

INTENT_AGENT_MAP: dict[str, list[str]] = {
    "company_faq": ["company_research_agent"],
    "resume_review": ["resume_research_agent"],
    "interview_preparation": ["interview_journey_agent"],
    "role_recommendation": ["career_agent", "resume_research_agent", "skill_intelligence_agent"],
    "skill_gap_analysis": ["skill_intelligence_agent", "career_agent"],
    "company_comparison": ["comparator_agent", "company_research_agent"],
    "roadmap": ["resume_research_agent", "skill_intelligence_agent", "career_agent"],
    "resume_improvement": ["resume_research_agent"],
    "career_guidance": ["career_agent", "resume_research_agent", "skill_intelligence_agent"],
    "general_chat": AGENT_NAMES,
}

INTENT_KEYWORDS: dict[str, list[str]] = {
    "company_faq": ["company", "about ", "tell me about", "overview", "culture",
                    "tech stack", "hiring", "what is", "who is"],
    "resume_review": ["resume", "cv", "curriculum vitae", "analyze resume",
                      "resume score", "resume analysis"],
    "interview_preparation": ["interview", "prepare", "practice", "mock", "round",
                              "hr round", "technical round", "crack"],
    "role_recommendation": ["career", "job", "role", "path", "recommend", "career path",
                            "which role", "what role", "skill", "suggest"],
    "skill_gap_analysis": ["skill gap", "missing skill", "upskill", "learning plan",
                           "learn", "improve", "what skills", "skills am", "gap"],
    "company_comparison": ["compare", "versus", "vs", "better", "best company",
                           "which company"],
    "roadmap": ["roadmap", "study", "week", "month plan", "30 day", "60 day",
                "preparation plan"],
    "resume_improvement": ["improve resume", "resume improvement", "better resume",
                           "optimize resume", "resume tips"],
    "career_guidance": ["career guidance", "future", "long term", "growth",
                        "salary", "promotion"],
}
