"""POST /career — standalone career recommendations."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.agents.career_agent import run_career_agent

router = APIRouter()


class CareerRequest(BaseModel):
    resume_text: str = Field(..., min_length=10)


class CareerResponse(BaseModel):
    recommended_role: dict
    output: str


@router.post("/career", response_model=CareerResponse)
async def career_endpoint(request: CareerRequest):
    try:
        state = {"resume_text": request.resume_text, "resume_data": None}
        result = run_career_agent(state)
        career_out = result.get("agent_outputs", {}).get("career_agent", {})
        return CareerResponse(
            recommended_role=career_out.get("recommended_role", {}),
            output=career_out.get("output", "No recommendation available."),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
