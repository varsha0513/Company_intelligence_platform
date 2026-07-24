"""POST /chat endpoint — main LangGraph orchestration entry point."""

import time
import uuid
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

from backend.graph.builder import build_graph
from backend.memory.conversation_memory import add_message

router = APIRouter()
graph = build_graph()


class ChatRequest(BaseModel):
    message: str = Field(default="", description="User message (frontend field)")
    query: str = Field(default="", description="User message (legacy alias)")
    company_id: Optional[str] = None
    company_name: Optional[str] = None
    company_json: Optional[dict] = None
    company_json_short: Optional[dict] = None
    company_json_full: Optional[dict] = None
    resume_text: Optional[str] = None
    resume_analysis: Optional[dict] = None
    profile: Optional[dict] = None
    role: Optional[dict] = None
    interview_stage: Optional[dict] = None
    skills: Optional[list] = None
    company_b_data: Optional[dict] = None
    company_b_json_short: Optional[dict] = None
    company_b_json_full: Optional[dict] = None
    decision_matrix: Optional[dict] = None
    chat_history: Optional[list[dict]] = None


class ChatResponse(BaseModel):
    response: str
    intent: str
    confidence: Optional[dict] = None
    reasoning: Optional[dict] = None
    execution_time: float = 0.0
    execution_order: list[str] = Field(default_factory=list)
    execution_times: dict[str, float] = Field(default_factory=dict)
    log: list[dict] = Field(default_factory=list)
    run_id: str = ""


@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    run_id = str(uuid.uuid4())[:8]
    start = time.perf_counter()

    try:
        user_query = request.message or request.query or ""
        company_id_str = str(request.company_id) if request.company_id else None

        if company_id_str:
            add_message(company_id_str, "user", user_query)

        current_company = {}
        if company_id_str:
            current_company["company_id"] = company_id_str
        if request.company_name:
            current_company["company_name"] = request.company_name

        initial_state = {
            "current_company": current_company,
            "company_data": request.company_json or {},
            "company_json_short": request.company_json_short or {},
            "company_json_full": request.company_json_full or {},
            "company_b_data": request.company_b_data or {},
            "company_b_json_short": request.company_b_json_short or {},
            "company_b_json_full": request.company_b_json_full or {},
            "resume_text": request.resume_text or "",
            "resume_data": request.resume_analysis or {},
            "resume_analysis": request.resume_analysis or {},
            "career_profile": request.profile or {},
            "recommended_role": request.role or {},
            "interview_stage": request.interview_stage or {},
            "interview_journey": request.interview_stage or {},
            "skills_list": request.skills or [],
            "decision_matrix": request.decision_matrix or {},
            "_run_id": run_id,
            "messages": [{"role": "user", "content": user_query}],
            "agent_outputs": {},
            "execution_order": [],
            "execution_times": {},
            "log": [],
            "reflection_loop_count": 0,
        }

        if request.chat_history:
            initial_state["conversation_history"] = request.chat_history

        result = await graph.ainvoke(initial_state)

        elapsed = round(time.perf_counter() - start, 3)

        response_text = result.get("response", "I processed your request but couldn't generate a response.")
        if company_id_str:
            add_message(company_id_str, "assistant", response_text)

        return ChatResponse(
            response=response_text,
            intent=result.get("intent", "general_chat"),
            confidence=result.get("confidence_score"),
            reasoning=result.get("reasoning"),
            execution_time=elapsed,
            execution_order=result.get("execution_order", []),
            execution_times=result.get("execution_times", {}),
            log=result.get("log", []),
            run_id=run_id,
        )

    except Exception as e:
        elapsed = round(time.perf_counter() - start, 3)
        raise HTTPException(
            status_code=500,
            detail={
                "error": str(e),
                "run_id": run_id,
                "execution_time": elapsed,
            },
        )
