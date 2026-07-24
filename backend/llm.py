"""Lightweight LLM integration — OpenAI chat completion with fallback."""

import json
import os
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini")


def llm_available() -> bool:
    return bool(OPENAI_API_KEY)


def _call_openai(system: str, prompt: str, temperature: float = 0.3) -> Optional[str]:
    """Call OpenAI chat completion and return the response text."""
    if not OPENAI_API_KEY:
        return None
    try:
        import httpx
        resp = httpx.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENAI_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": LLM_MODEL,
                "messages": [
                    {"role": "system", "content": system},
                    {"role": "user", "content": prompt},
                ],
                "temperature": temperature,
                "max_tokens": 1024,
            },
            timeout=30,
        )
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"]
    except Exception:
        return None


def llm_reason(consolidated: dict, intent: str, resume_data: dict, company_data: dict) -> Optional[dict]:
    """Use LLM to produce structured reasoning from consolidated agent outputs."""
    system = (
        "You are an AI Placement Mentor reasoning engine. "
        "Analyze the provided student data and return a JSON object with exactly these keys: "
        "selection_probability (0-100 integer), skill_gap_severity (Low|Moderate|High|Unknown), "
        "interview_readiness (0-100), resume_readiness (0-100), career_suitability (0-100), "
        "recommendations (array of 2-4 concise strings). "
        "Return ONLY valid JSON, no markdown, no explanation."
    )

    prompt = json.dumps({
        "intent": intent,
        "consolidated_agent_outputs": consolidated,
        "resume_data": resume_data,
        "company_data": company_data,
    }, default=str)

    response = _call_openai(system, prompt)
    if not response:
        return None

    try:
        cleaned = response.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1]
            cleaned = cleaned.rsplit("\n", 1)[0]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
        result = json.loads(cleaned)
        required_keys = {"selection_probability", "skill_gap_severity", "interview_readiness", "resume_readiness", "career_suitability", "recommendations"}
        if not required_keys.issubset(result.keys()):
            return None
        return result
    except (json.JSONDecodeError, KeyError):
        return None


def llm_reflect(reasoning: dict, validation: dict, testing: dict) -> Optional[dict]:
    """Use LLM to critique the reasoning and decide if a retry is needed."""
    system = (
        "You are a quality assurance critic for a placement recommendation system. "
        "Evaluate the reasoning output and return a JSON object with exactly: "
        "critique (array of strings noting any issues), "
        "quality (one of 'good', 'acceptable', 'poor'), "
        "loop_decision (either 'proceed' or 're_reason'). "
        "Return ONLY valid JSON."
    )

    prompt = json.dumps({
        "reasoning": reasoning,
        "validation": validation,
        "testing": testing,
    }, default=str)

    response = _call_openai(system, prompt)
    if not response:
        return None

    try:
        cleaned = response.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1]
            cleaned = cleaned.rsplit("\n", 1)[0]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
        result = json.loads(cleaned)
        if not {"critique", "quality", "loop_decision"}.issubset(result.keys()):
            return None
        return result
    except (json.JSONDecodeError, KeyError):
        return None


def llm_generate_response(
    intent: str,
    consolidated: dict,
    reasoning: dict,
    confidence: Optional[dict],
    testing: Optional[dict],
) -> Optional[str]:
    """Use LLM to generate a natural language response from structured data."""
    system = (
        "You are an AI Placement Mentor for college students. "
        "Generate a helpful, concise response based on the provided analysis data. "
        "Use bullet points, short paragraphs, and a supportive tone. "
        "Keep the response under 250 words. "
        "Do not mention that you are an AI. "
        "Use the student's name if available."
    )

    prompt = json.dumps({
        "intent": intent,
        "consolidated_data": consolidated,
        "reasoning": reasoning,
        "confidence": confidence,
        "quality_checks": testing,
    }, default=str)

    return _call_openai(system, prompt, temperature=0.5)
