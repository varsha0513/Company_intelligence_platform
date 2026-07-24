from pydantic import BaseModel
from typing import Optional


class ChatRequest(BaseModel):
    message: str
    company_id: Optional[int] = None
    company_name: Optional[str] = None
    company_json: Optional[dict] = None
    resume_text: Optional[str] = None
    resume_analysis: Optional[dict] = None
    profile: Optional[dict] = None
    role: Optional[dict] = None
    interview_stage: Optional[dict] = None
    skills: Optional[list] = None
    chat_history: Optional[list[dict]] = None


class ChatResponse(BaseModel):
    response: str
    intent: str
    agents_used: list[str]
    execution_order: list[str]
    execution_times: dict[str, float]
    state_snapshot: dict


class ResumeAnalysisRequest(BaseModel):
    file_bytes: bytes
    file_name: str
    company_id: Optional[int] = None


class InterviewRequest(BaseModel):
    company_id: int
    role_name: str
    current_stage: Optional[str] = None


class CareerRequest(BaseModel):
    company_id: int
    resume_text: str


class CompareRequest(BaseModel):
    company_a_id: int
    company_b_id: int
    weights: Optional[dict[str, float]] = None
    resume_text: Optional[str] = None


class AgentLog(BaseModel):
    agent: str
    input: str
    output: str
    execution_time: float
    error: Optional[str] = None


class GraphStatus(BaseModel):
    status: str
    last_run: Optional[float] = None
    total_runs: int = 0
    agent_stats: dict[str, dict] = {}
