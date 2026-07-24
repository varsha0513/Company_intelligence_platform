"""POST /interview — standalone interview preparation."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

from backend.tools.interview_tool import (
    get_company_interview_process,
    get_common_interview_questions,
    get_interview_tips,
    estimate_interview_difficulty,
    get_passing_probability,
)

router = APIRouter()


class InterviewRequest(BaseModel):
    company_short: Optional[dict] = Field(default_factory=dict)
    company_full: Optional[dict] = Field(default_factory=dict)
    resume_text: Optional[str] = ""


class InterviewResponse(BaseModel):
    process: str
    questions: list[str]
    tips: list[str]
    difficulty: int
    passing_probability: dict


@router.post("/interview", response_model=InterviewResponse)
async def interview_endpoint(request: InterviewRequest):
    try:
        short = request.company_short or {}
        process = get_company_interview_process(short)
        questions = get_common_interview_questions(short)
        tips = get_interview_tips()
        difficulty = estimate_interview_difficulty(short)
        passing = get_passing_probability(short, request.resume_text or "")

        return InterviewResponse(
            process=process,
            questions=questions,
            tips=tips,
            difficulty=difficulty,
            passing_probability=passing,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
