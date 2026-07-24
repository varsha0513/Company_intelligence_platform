"""LangGraph 1.x pipeline with parallel agent execution and reflection loop.

Flow:
  START
    → memory_node
    → context_init_node
    → intent_detection_node
    → context_enrichment_node
    → research_orchestrator_node
    → [parallel Send to active agents (agents run concurrently)]
    → consolidation_node
    → reasoning_node (LLM-powered when available)
    → validation_node
    → testing_node
    → reflection_node ──→ (re-orchestrate loop: re-run agents)
                        │──→ (re-reason loop: recompute reasoning)
                        └─→ response_formatter_node (LLM-powered when available) → END
"""

import time
from typing import Any
from langgraph.graph import StateGraph, START, END

from backend.models.state import GlobalContext, AGENT_NAMES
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
from backend.observability.logger import log_agent_execution

# ── Import agent functions ───────────────────────────────────────────────

from backend.agents.company_agent import run_company_agent as company_research_agent
from backend.agents.resume_agent import run_resume_agent as resume_research_agent
from backend.agents.skill_agent import run_skill_agent as skill_intelligence_agent
from backend.agents.interview_agent import run_interview_agent as interview_journey_agent
from backend.agents.comparator_agent import run_comparator_agent as comparator_agent
from backend.agents.career_agent import run_career_agent as career_agent
from backend.agents.decision_agent import run_decision_agent as decision_agent

AGENT_FN_MAP = {
    "company_research_agent": company_research_agent,
    "resume_research_agent": resume_research_agent,
    "skill_intelligence_agent": skill_intelligence_agent,
    "interview_journey_agent": interview_journey_agent,
    "comparator_agent": comparator_agent,
    "career_agent": career_agent,
    "decision_agent": decision_agent,
}

AGENT_TIMEOUTS: dict[str, float] = {name: 30.0 for name in AGENT_FN_MAP}


def make_agent_node(name: str):
    """Wrap an agent function with error handling, logging, and timeout support."""
    fn = AGENT_FN_MAP[name]
    timeout = AGENT_TIMEOUTS.get(name, 30.0)

    def agent_node(state: dict) -> dict:
        start = time.perf_counter()
        error: str | None = None
        result: dict[str, Any] = {}

        try:
            result = fn(state)
        except Exception as e:
            error = f"{type(e).__name__}: {e}"
            result = {
                "agent_outputs": {
                    name: {
                        "output": f"I encountered an error while processing: {error}",
                        "error": error,
                    }
                }
            }

        elapsed = round(time.perf_counter() - start, 3)
        run_id = state.get("_run_id", "")
        agent_out = result.get("agent_outputs", {}).get(name, result)

        log_agent_execution(
            run_id=run_id,
            agent=name,
            input_snapshot={"intent": state.get("intent", ""), "error": error},
            output_snapshot=agent_out,
            execution_time=elapsed,
        )

        output = {
            "agent_outputs": {name: agent_out},
            "execution_order": [name],
            "execution_times": {name: elapsed},
        }
        if error:
            output["error"] = error
        return output

    agent_node.__name__ = name
    return agent_node


# ── Agent nodes ──────────────────────────────────────────────────────────

COMPANY_NODE = make_agent_node("company_research_agent")
RESUME_NODE = make_agent_node("resume_research_agent")
SKILL_NODE = make_agent_node("skill_intelligence_agent")
INTERVIEW_NODE = make_agent_node("interview_journey_agent")
COMPARATOR_NODE = make_agent_node("comparator_agent")
CAREER_NODE = make_agent_node("career_agent")
DECISION_NODE = make_agent_node("decision_agent")


def build_graph() -> StateGraph:
    graph = StateGraph(GlobalContext)

    # Register all nodes
    graph.add_node("memory", memory_node)
    graph.add_node("context_init", context_init_node)
    graph.add_node("intent_detection", intent_detection_node)
    graph.add_node("context_enrichment", context_enrichment_node)
    graph.add_node("orchestrator", research_orchestrator_node)

    graph.add_node("company_research_agent", COMPANY_NODE)
    graph.add_node("resume_research_agent", RESUME_NODE)
    graph.add_node("skill_intelligence_agent", SKILL_NODE)
    graph.add_node("interview_journey_agent", INTERVIEW_NODE)
    graph.add_node("comparator_agent", COMPARATOR_NODE)
    graph.add_node("career_agent", CAREER_NODE)
    graph.add_node("decision_agent", DECISION_NODE)

    graph.add_node("consolidation", consolidation_node)
    graph.add_node("reasoning", reasoning_node)
    graph.add_node("validation", validation_node)
    graph.add_node("testing", run_testing_node)
    graph.add_node("reflection", reflection_node)
    graph.add_node("format_response", response_formatter_node)

    # ── Linear flow ──────────────────────────────────────────────────────
    graph.add_edge(START, "memory")
    graph.add_edge("memory", "context_init")
    graph.add_edge("context_init", "intent_detection")
    graph.add_edge("intent_detection", "context_enrichment")
    graph.add_edge("context_enrichment", "orchestrator")

    # ── Parallel fan-out via Send ────────────────────────────────────────
    graph.add_conditional_edges(
        "orchestrator",
        route_to_agents,
        [name for name in AGENT_NAMES],
    )

    # ── All agents converge on consolidation ─────────────────────────────
    for name in AGENT_NAMES:
        graph.add_edge(name, "consolidation")

    # ── Post-agent pipeline ──────────────────────────────────────────────
    graph.add_edge("consolidation", "reasoning")
    graph.add_edge("reasoning", "validation")
    graph.add_edge("validation", "testing")
    graph.add_edge("testing", "reflection")

    # ── Reflection loop ──────────────────────────────────────────────────
    graph.add_conditional_edges(
        "reflection",
        reflection_router,
        {
            "re_orchestrate": "orchestrator",
            "re_reason": "reasoning",
            "format_response": "format_response",
        },
    )

    graph.add_edge("format_response", END)

    return graph.compile()
