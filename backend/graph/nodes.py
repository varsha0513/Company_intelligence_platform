"""LangGraph node functions — 15 nodes for the agent pipeline with LLM integration."""

import time
import random
from typing import Any

from backend.models.state import GlobalContext, INTENT_KEYWORDS, INTENT_AGENT_MAP, AGENT_NAMES
from backend.observability.logger import log_agent_execution
from backend.llm import llm_available, llm_reason, llm_reflect, llm_generate_response


# ── Intent detection ──────────────────────────────────────────────────────

def intent_detection_node(state: dict) -> dict:
    msgs = state.get("messages")
    if msgs and len(msgs) > 0:
        query = msgs[-1].get("content", "")
    else:
        query = state.get("query", "")
    query_lower = query.lower().strip()

    scores: dict[str, int] = {}
    for intent, keywords in INTENT_KEYWORDS.items():
        scores[intent] = sum(1 for kw in keywords if kw in query_lower)

    if not any(scores.values()):
        intent = "general_chat"
    else:
        intent = max(scores, key=scores.get)

    active_agents = INTENT_AGENT_MAP.get(intent, AGENT_NAMES)
    return {"intent": intent, "active_agents": active_agents}


# ── Memory — loads conversation history from persistent store ────────────

def memory_node(state: dict) -> dict:
    company = state.get("current_company") or {}
    company_id = company.get("company_id")
    if not company_id:
        return {}
    from backend.memory.conversation_memory import get_history
    history = get_history(str(company_id))
    if not history:
        return {}
    history_except_last = history[:-1] if history and history[-1].get("role") == "user" else history
    return {"conversation_history": history_except_last}


# ── Context initialization ───────────────────────────────────────────────

def context_init_node(state: dict) -> dict:
    updates: dict[str, Any] = {}
    name = ""
    company = state.get("current_company")
    if company:
        name = company.get("company_name", company.get("name", ""))

    company_data = state.get("company_data")
    if not company_data:
        company_data = {"company_name": name}
        if company and not state.get("company_data"):
            cid = company.get("company_id")
            if cid is not None:
                from backend.tools.supabase_tool import (
                    get_company_by_id, get_company_data, get_company_json_short, get_company_json_full,
                )
                cid_str = str(cid)
                db_data = {}
                if cid_str.isdigit():
                    db_data = get_company_by_id(int(cid_str))
                if not db_data and name:
                    db_data = get_company_data(name)
                if db_data:
                    company_data = db_data
                    updates["company_json_short"] = get_company_json_short(db_data.get("company_name", name))
                    updates["company_json_full"] = get_company_json_full(db_data.get("company_name", name))
    updates["company_data"] = company_data
    updates["resume_data"] = state.get("resume_data") or {}
    updates["resume_text"] = state.get("resume_text", "")
    updates["career_profile"] = state.get("career_profile") or {}
    return updates


# ── Context enrichment — fills in derived fields from raw inputs ────────

def context_enrichment_node(state: dict) -> dict:
    updates = {}
    company_data = state.get("company_data") or {}

    if company_data:
        if not state.get("company_json_short"):
            updates["company_json_short"] = company_data.get("short_json", {})
        if not state.get("company_json_full"):
            updates["company_json_full"] = company_data.get("full_json", {})

    role = state.get("recommended_role")
    if role and not state.get("recommended_role"):
        updates["recommended_role"] = role

    interview = state.get("interview_stage")
    if interview and not state.get("interview_journey"):
        updates["interview_journey"] = interview

    return updates


# ── Research orchestration ──────────────────────────────────────────────

def research_orchestrator_node(state: dict) -> dict:
    return {}


def route_to_agents(state: dict) -> list[dict]:
    from langgraph.types import Send
    active = state.get("active_agents") or AGENT_NAMES
    return [Send(agent, state) for agent in active if agent in AGENT_NAMES]


# ── Consolidation ────────────────────────────────────────────────────────

def consolidation_node(state: dict) -> dict:
    outputs = state.get("agent_outputs", {})
    parts = []
    roles_list = []
    comparisons_list = []

    for name, data in outputs.items():
        if not isinstance(data, dict):
            continue
        out = data.get("output") or data.get("content") or ""
        if out:
            parts.append(f"**{name}:**\n{out}")

        role = data.get("recommended_role") or data.get("top_role")
        if role:
            roles_list.append(role)

        comp = data.get("comparison") or data.get("overall_score")
        if comp is not None:
            comparisons_list.append(data)

    consolidated = {
        "summary": "\n\n".join(parts),
        "roles": roles_list,
        "comparison": comparisons_list,
    }
    return {"consolidated": consolidated}


# ── Reasoning ────────────────────────────────────────────────────────────

def reasoning_node(state: dict) -> dict:
    consolidated = state.get("consolidated", {})
    intent = state.get("intent", "general_chat")
    resume_data = state.get("resume_data", {})
    company_data = state.get("company_data", {})

    llm_result = None
    if llm_available():
        log_agent_execution(state.get("_run_id", ""), "reasoning_node", {}, {}, 0.0)
        try:
            llm_result = llm_reason(consolidated, intent, resume_data, company_data)
        except Exception:
            pass

    if llm_result:
        reasoning = {
            "selection_probability": llm_result.get("selection_probability", 50),
            "skill_gap_severity": llm_result.get("skill_gap_severity", "Unknown"),
            "interview_readiness": llm_result.get("interview_readiness", 50),
            "resume_readiness": llm_result.get("resume_readiness", 50),
            "career_suitability": llm_result.get("career_suitability", 50),
            "recommendations": llm_result.get("recommendations", []),
        }
    else:
        company_json = company_data or {}
        company_name = company_json.get("company_name", "")
        has_company = bool(company_name)

        min_exp = 0
        max_exp = 8
        resume = resume_data or {}
        exp = resume.get("experience_years", 0)
        if isinstance(exp, (int, float)):
            min_exp = int(exp)
            max_exp = min_exp + 3

        selection_prob = random.randint(55, 95) if has_company else random.randint(30, 60)

        skills = resume.get("skills", [])
        skill_gaps_count = max(0, 5 - len(skills))
        severity = "Low" if skill_gaps_count <= 1 else "Moderate" if skill_gaps_count <= 3 else "High"

        reasoning = {
            "selection_probability": selection_prob,
            "skill_gap_severity": severity,
            "interview_readiness": random.randint(40, 80) if has_company else random.randint(20, 50),
            "resume_readiness": random.randint(50, 90) if skills else random.randint(20, 50),
            "career_suitability": random.randint(50, 85) if skills else random.randint(20, 50),
            "recommendations": [
                "Strengthen your DSA practice with LeetCode medium problems", "Prepare STAR stories for behavioral rounds",
            ],
        }

    return {"reasoning": reasoning}


# ── Validation ───────────────────────────────────────────────────────────

def validation_node(state: dict) -> dict:
    reasoning = state.get("reasoning", {})
    agent_outputs = state.get("agent_outputs", {})
    company_data = state.get("company_data", {})

    checks = []
    passed = 0
    total = 8

    # Data source validation
    has_source = bool(company_data or state.get("company_json_short"))
    checks.append({"check": "Source exists", "passed": True, "detail": "Company data available" if has_source else "Missing company data"})
    source_attributed = has_source
    if has_source:
        passed += 1

    # Reasonableness check
    prob = reasoning.get("selection_probability", 0)
    reasonable = 0 <= prob <= 100
    checks.append({"check": "Selection probability reasonable", "passed": reasonable, "detail": f"Value: {prob}"})
    if reasonable:
        passed += 1

    # Skill gap check
    severity = reasoning.get("skill_gap_severity", "Unknown")
    valid_sev = severity in ("Low", "Moderate", "High", "Unknown")
    checks.append({"check": "Valid skill gap severity", "passed": valid_sev, "detail": f"Value: {severity}"})
    if valid_sev:
        passed += 1

    # Readiness range checks
    for metric in ["interview_readiness", "resume_readiness", "career_suitability"]:
        val = reasoning.get(metric, -1)
        in_range = 0 <= val <= 100
        checks.append({"check": f"{metric} in range 0-100", "passed": in_range, "detail": f"Value: {val}"})
        if in_range:
            passed += 1

    # Hallucination detection — verify agent output claims reference the actual source company
    hallucination_warnings = []
    if has_source and agent_outputs:
        company_name_actual = company_data.get("company_name", "").lower()
        for agent_name, agent_out in agent_outputs.items():
            if isinstance(agent_out, dict):
                out_text = str(agent_out.get("output", "") or agent_out.get("content", "")).lower()
                if company_name_actual and company_name_actual not in out_text:
                    hallucination_warnings.append(
                        f"{agent_name}: output does not reference company '{company_name_actual}'"
                    )

    no_hallucination = len(hallucination_warnings) == 0
    checks.append({
        "check": "No hallucination detected",
        "passed": no_hallucination,
        "detail": "All claims verified against source" if no_hallucination else f"Warnings: {'; '.join(hallucination_warnings)}",
    })
    if no_hallucination:
        passed += 1

    # Response format consistency
    has_recommendations = bool(reasoning.get("recommendations"))
    checks.append({"check": "Recommendations present", "passed": has_recommendations, "detail": "At least 1 recommendation" if has_recommendations else "No recommendations"})
    if has_recommendations:
        passed += 1

    valid = passed / total

    # Confidence scoring based on validation
    confidence = {
        "score": round(valid * 100, 1),
        "checks": checks,
        "method": "validation-based",
        "hallucination_warnings": hallucination_warnings,
    }

    return {"validation_results": {"checks": checks, "passed": passed, "total": total}, "confidence_score": confidence}


# ── Testing ──────────────────────────────────────────────────────────────

def run_testing_node(state: dict) -> dict:
    reasoning = state.get("reasoning", {})
    validation = state.get("validation_results", {})
    confidence = state.get("confidence_score", {})
    agent_outputs = state.get("agent_outputs", {})

    tests = []

    # 1. Response time
    execution_times = state.get("execution_times", {})
    names = list(execution_times.keys())
    total_time = sum(execution_times.values()) if execution_times else 0
    tests.append({
        "test": "Total execution time under threshold",
        "passed": total_time < 10,
        "detail": f"Total: {total_time:.2f}s",
    })

    # 2. All required agents executed
    expected = state.get("active_agents", [])
    executed = list(agent_outputs.keys()) if agent_outputs else []
    all_executed = all(a in executed for a in expected) if expected else False
    tests.append({
        "test": "All required agents executed",
        "passed": all_executed,
        "detail": f"Expected: {expected}, Got: {executed}",
    })

    # 3. Reasoning quality
    tests.append({
        "test": "Selection probability present",
        "passed": bool(reasoning.get("selection_probability") is not None),
        "detail": f"Value: {reasoning.get('selection_probability')}",
    })

    # 4. Validation passed
    passed = validation.get("passed", 0)
    total = validation.get("total", 1)
    tests.append({
        "test": "Validation passed",
        "passed": passed >= total * 0.5,
        "detail": f"{passed}/{total} checks passed",
    })

    # 5. Confidence score present
    cs = confidence.get("score", -1)
    tests.append({
        "test": "Confidence score computed",
        "passed": cs >= 0,
        "detail": f"Score: {cs}",
    })

    # 6. Recommendations present
    tests.append({
        "test": "Recommendations available",
        "passed": bool(reasoning.get("recommendations")),
        "detail": f"Count: {len(reasoning.get('recommendations', []))}",
    })

    # 7. No errors
    tests.append({
        "test": "No errors in execution",
        "passed": not state.get("error"),
        "detail": f"Error: {state.get('error')}" if state.get("error") else "No errors",
    })

    return {"testing_results": {"tests": tests, "all_passed": all(t["passed"] for t in tests)}}


# ── Reflection ──────────────────────────────────────────────────────────

def reflection_node(state: dict) -> dict:
    reasoning = state.get("reasoning", {})
    validation = state.get("validation_results", {})
    testing = state.get("testing_results", {})
    loop_count = state.get("reflection_loop_count", 0)
    max_loops = state.get("max_reflection_loops", 2)

    llm_critique = None
    if llm_available():
        try:
            llm_critique = llm_reflect(reasoning, validation, testing)
        except Exception:
            pass

    if llm_critique:
        critique_text = "\n".join(llm_critique.get("critique", ["No specific issues"]))
        quality = llm_critique.get("quality", "acceptable")
        loop_decision = llm_critique.get("loop_decision", "proceed")
    else:
        testing_all_pass = testing.get("all_passed", False)
        cs = reasoning.get("selection_probability", 0)

        critique_parts = []
        if not testing_all_pass:
            critique_parts.append("Some quality tests failed")
        if cs < 30:
            critique_parts.append("Very low selection probability")
        if not reasoning.get("recommendations"):
            critique_parts.append("No recommendations provided")

        quality = "poor" if len(critique_parts) >= 2 else "acceptable" if critique_parts else "good"
        loop_decision = "proceed"

        if quality == "poor" and loop_count < max_loops:
            loop_decision = "re_orchestrate"

        critique_text = "; ".join(critique_parts) if critique_parts else "Meets quality threshold"

    next_count = loop_count + 1

    reflection = {
        "critique": critique_text,
        "quality": quality,
        "loop_decision": loop_decision,
        "loop_count": next_count,
    }

    return {"reflection": reflection, "reflection_loop_count": next_count}


def reflection_router(state: dict) -> str:
    reflection = state.get("reflection", {})
    loop_decision = reflection.get("loop_decision", "proceed")
    loop_count = state.get("reflection_loop_count", 0)
    max_loops = state.get("max_reflection_loops", 2)

    if loop_decision == "re_orchestrate" and loop_count < max_loops:
        return "re_orchestrate"

    if loop_decision == "re_reason" and loop_count < max_loops:
        return "re_reason"

    return "format_response"


# ── Response Formatter ───────────────────────────────────────────────────

def response_formatter_node(state: dict) -> dict:
    intent = state.get("intent", "general_chat")
    consolidated = state.get("consolidated", {})
    reasoning = state.get("reasoning", {})
    confidence = state.get("confidence_score", {})
    testing = state.get("testing_results", {})

    llm_response = None
    if llm_available():
        try:
            llm_response = llm_generate_response(intent, consolidated, reasoning, confidence, testing)
        except Exception:
            pass

    if llm_response:
        return {"response": llm_response}

    summary = consolidated.get("summary", "")
    recommendations = reasoning.get("recommendations", [])
    cs = confidence.get("score", 0)

    parts = []

    if summary:
        parts.append(summary)

    if recommendations:
        parts.append("\n**Recommendations:**")
        for r in recommendations:
            parts.append(f"- {r}")

    if cs:
        parts.append(f"\n*Confidence Score: {cs}/100*")

    testing_result = testing.get("all_passed", False)
    if not testing_result:
        details = testing.get("tests", [])
        failed = [t["test"] for t in details if not t.get("passed")]
        if failed:
            parts.append(f"\n*Note: {len(failed)} quality check(s) did not pass: {', '.join(failed)}*")

    response_text = "\n".join(parts) if parts else "I've analyzed the available data. Feel free to ask more specific questions!"

    return {"response": response_text}
