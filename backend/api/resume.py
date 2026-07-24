"""POST /resume/analyze — standalone resume analysis."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.tools.resume_tool import (
    extract_skills_from_text,
    score_resume,
    analyze_resume_structure,
    extract_experience_years,
    get_resume_improvement_suggestions,
)

router = APIRouter()


class ResumeRequest(BaseModel):
    resume_text: str = Field(..., min_length=10)


class ResumeResponse(BaseModel):
    score: int
    word_count: int
    skills: list[str]
    experience_years: int
    structure: dict
    suggestions: list[str]


@router.post("/resume/analyze", response_model=ResumeResponse)
async def resume_analyze_endpoint(request: ResumeRequest):
    try:
        skills = extract_skills_from_text(request.resume_text)
        score_data = score_resume(request.resume_text)
        structure = analyze_resume_structure(request.resume_text)
        experience = extract_experience_years(request.resume_text)
        suggestions = get_resume_improvement_suggestions(request.resume_text)

        return ResumeResponse(
            score=score_data["score"],
            word_count=score_data["word_count"],
            skills=skills,
            experience_years=experience,
            structure=structure,
            suggestions=suggestions,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
