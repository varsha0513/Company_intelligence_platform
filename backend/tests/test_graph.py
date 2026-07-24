"""Comprehensive tests for the LangGraph pipeline execution."""

import pytest
from backend.graph.builder import build_graph
from backend.graph.nodes import (
    memory_node,
    context_init_node,
    intent_detection_node,
    context_enrichment_node,
    research_orchestrator_node,
    route_to_agents,
    consolidation_node,
    reasoning_node,
    validation_node,
    run_testing_node,
    reflection_node,
    reflection_router,
    response_formatter_node,
)
from backend.models.state import GlobalContext, AGENT_NAMES


@pytest.fixture
def graph():
    return build_graph()


@pytest.fixture
def sample_state():
    return {
        "query": "What is Google's interview process?",
        "current_company": {"company_id": "google"},
        "company_data": {
            "company_id": "google",
            "name": "Google",
            "short_json": {
                "Company Name": "Google",
                "Industry": "Technology",
                "Hiring Process": "Resume → OA → Phone → On-site (4-5 rounds)",
                "Roles Offered": ["Software Engineer", "Data Scientist"],
            },
            "full_json": {
                "name": "Google",
                "placements": ["2024: 12 students"],
            },
        },
        "resume_text": "Experienced Python developer with SQL and AWS skills.",
        "resume_data": {"skills": ["python", "sql", "aws"], "score": 75},
        "messages": [],
        "agent_outputs": {},
        "active_agents": AGENT_NAMES,
        "execution_order": [],
        "execution_times": {},
        "log": [],
        "reflection_loop_count": 0,
        "max_reflection_loops": 2,
        "company_json_short": {
            "Company Name": "Google",
            "Industry": "Technology",
            "Hiring Process": "Resume → OA → Phone → On-site (4-5 rounds)",
            "Roles Offered": ["Software Engineer", "Data Scientist"],
        },
        "company_json_full": {
            "name": "Google",
            "placements": ["2024: 12 students"],
        },
        "_run_id": "test-run-001",
    }


# ── Individual node tests ──────────────────────────────────────────────


def test_intent_detection_node():
    state = {"messages": [{"role": "user", "content": "Tell me about this company"}], "query": "Tell me about this company"}
    result = intent_detection_node(state)
    assert "intent" in result
    assert "active_agents" in result
    assert isinstance(result["active_agents"], list)


def test_context_init_node():
    state = {"current_company": {"company_id": "google"}, "company_data": None}
    result = context_init_node(state)
    assert "company_data" in result


def test_context_enrichment_node(sample_state):
    result = context_enrichment_node(sample_state)
    assert result is not None


def test_research_orchestrator_node():
    state = {"active_agents": ["company_research_agent", "skill_intelligence_agent"]}
    result = research_orchestrator_node(state)
    assert result is not None


def test_route_to_agents(sample_state):
    sends = route_to_agents(sample_state)
    assert len(sends) == 7
    for send in sends:
        assert send.node in AGENT_NAMES


def test_consolidation_node():
    state = {
        "agent_outputs": {
            "company_research_agent": {"output": "Company info"},
            "skill_intelligence_agent": {"output": "Skill info"},
        }
    }
    result = consolidation_node(state)
    assert "consolidated" in result
    assert result["consolidated"]["summary"] != ""


def test_reasoning_node(sample_state):
    state = {**sample_state, "consolidated": {
        "company": {},
        "resume": {},
        "skills": {"missing_skills": ["java", "docker"], "required_skills": ["python", "java", "docker"]},
        "interview": {"difficulty": 7, "passing_probability": {"probability": 60}},
        "comparison": {},
    }}
    result = reasoning_node(state)
    assert "reasoning" in result
    assert "selection_probability" in result["reasoning"]
    assert "skill_gap_severity" in result["reasoning"]
    assert "recommendations" in result["reasoning"]


def test_validation_node(sample_state):
    state = {**sample_state, "consolidated": {}, "reasoning": {"selection_probability": 75, "resume_readiness": 75}}
    result = validation_node(state)
    assert "validation_results" in result
    assert "confidence_score" in result
    assert 0 <= result["confidence_score"]["score"] <= 100


def test_testing_node(sample_state):
    state = {**sample_state, "consolidated": {}, "reasoning": {"recommendations": ["Improve skills"], "resume_readiness": 75}, "validation_results": {"passed": True}}
    result = run_testing_node(state)
    assert "testing_results" in result
    assert "tests" in result["testing_results"]
    assert "all_passed" in result["testing_results"]


def test_reflection_node():
    state = {
        "testing_results": {"passed": True},
        "reasoning": {"recommendations": ["Improve skills"]},
        "validation_results": {"passed": True},
        "reflection_loop_count": 0,
        "max_reflection_loops": 2,
    }
    result = reflection_node(state)
    assert "reflection" in result
    assert "quality" in result["reflection"]
    assert "loop_decision" in result["reflection"]


def test_reflection_router_proceed():
    state = {"reflection": {"loop_decision": "format_response"}}
    assert reflection_router(state) == "format_response"


def test_reflection_router_retry():
    state = {"reflection": {"loop_decision": "re_orchestrate"}, "reflection_loop_count": 0, "max_reflection_loops": 2}
    assert reflection_router(state) == "re_orchestrate"

def test_reflection_poor_quality_triggers_retry():
    result = reflection_node({
        "testing_results": {"all_passed": False, "tests": [{"passed": False, "test": "test1"}]},
        "reasoning": {"recommendations": []},
        "validation_results": {"passed": False},
        "reflection_loop_count": 0,
        "max_reflection_loops": 2,
    })
    assert result["reflection"]["loop_decision"] == "re_orchestrate"


def test_reflection_good_quality_proceeds():
    result = reflection_node({
        "testing_results": {"all_passed": True, "tests": [{"passed": True, "test": "test1"}]},
        "reasoning": {"recommendations": ["Improve skills"]},
        "validation_results": {"passed": True},
        "reflection_loop_count": 1,
        "max_reflection_loops": 2,
    })
    assert result["reflection"]["loop_decision"] == "proceed"


def test_response_formatter_node(sample_state):
    state = {
        **sample_state,
        "consolidated": {"summary": "Google is a tech company."},
        "reasoning": {"selection_probability": 80, "recommendations": ["Learn DSA"]},
        "confidence_score": {"score": 85},
        "testing_results": {"all_passed": True},
        "validation_results": {"passed": True},
        "intent": "company_faq",
        "response_type": "chat",
    }
    result = response_formatter_node(state)
    assert "response" in result
    assert len(result["response"]) > 0


# ── Full graph execution tests ─────────────────────────────────────────


@pytest.mark.asyncio
async def test_graph_executes(graph, sample_state):
    result = await graph.ainvoke(sample_state)
    assert result is not None
    assert "response" in result
    assert len(result["response"]) > 0


@pytest.mark.asyncio
async def test_graph_assigns_intent(graph, sample_state):
    result = await graph.ainvoke(sample_state)
    assert "intent" in result
    assert result["intent"] != ""


@pytest.mark.asyncio
async def test_graph_has_confidence_score(graph, sample_state):
    result = await graph.ainvoke(sample_state)
    assert "confidence_score" in result
    assert result["confidence_score"]["score"] >= 0


@pytest.mark.asyncio
async def test_graph_has_reasoning(graph, sample_state):
    result = await graph.ainvoke(sample_state)
    assert "reasoning" in result
    assert "recommendations" in result["reasoning"]


@pytest.mark.asyncio
async def test_graph_executes_all_agents(graph, sample_state):
    result = await graph.ainvoke(sample_state)
    assert "execution_order" in result
    for agent in AGENT_NAMES:
        assert agent in result["execution_order"], f"{agent} not executed"


@pytest.mark.asyncio
async def test_graph_reflection_loop_limit(graph, sample_state):
    """Test that reflection loops don't exceed max."""
    result = await graph.ainvoke(sample_state)
    assert result["reflection_loop_count"] <= 2


@pytest.mark.asyncio
async def test_graph_no_errors(graph, sample_state):
    result = await graph.ainvoke(sample_state)
    assert result.get("error") is None


@pytest.mark.asyncio
async def test_graph_with_minimal_state(graph):
    """Test graph handles minimal state gracefully."""
    state = {"query": "hello", "messages": [], "agent_outputs": {}, "execution_order": [], "execution_times": {}, "log": [], "reflection_loop_count": 0, "max_reflection_loops": 2}
    result = await graph.ainvoke(state)
    assert result is not None
    assert "response" in result


@pytest.mark.asyncio
async def test_graph_with_resume_query(graph, sample_state):
    """Test with resume-related query."""
    state = {**sample_state, "query": "Analyze my resume skills"}
    result = await graph.ainvoke(state)
    assert "response" in result
    assert len(result["response"]) > 0


@pytest.mark.asyncio
async def test_graph_parallel_execution(graph, sample_state):
    """Verify parallel agent execution produces all outputs."""
    result = await graph.ainvoke(sample_state)
    assert "agent_outputs" in result
    for agent in AGENT_NAMES:
        assert agent in result["agent_outputs"], f"{agent} missing from outputs"
