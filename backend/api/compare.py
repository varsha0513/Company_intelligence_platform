"""POST /compare — cross-company comparison with two companies."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

from backend.tools.comparator_tool import (
    compare_company_data,
    compare_roles,
    compare_culture,
    compare_compensation,
    compare_growth,
    compare_tech_stack,
    compare_hiring_process,
)

router = APIRouter()


class CompareRequest(BaseModel):
    company_a_short: Optional[dict] = Field(default_factory=dict)
    company_a_full: Optional[dict] = Field(default_factory=dict)
    company_b_short: Optional[dict] = Field(default_factory=dict)
    company_b_full: Optional[dict] = Field(default_factory=dict)


class CompareResponse(BaseModel):
    overview: dict
    roles: dict
    culture: dict
    compensation: dict
    growth: dict
    tech_stack: dict
    hiring_process: dict


@router.post("/compare", response_model=CompareResponse)
async def compare_endpoint(request: CompareRequest):
    try:
        short_a = request.company_a_short or {}
        full_a = request.company_a_full or {}
        short_b = request.company_b_short or {}
        full_b = request.company_b_full or {}

        if not short_a and not short_b:
            raise HTTPException(status_code=400, detail="At least one company's data is required")

        return CompareResponse(
            overview=compare_company_data(short_a, full_a, short_b, full_b),
            roles=compare_roles(short_a, full_a, short_b, full_b),
            culture=compare_culture(short_a, full_a, short_b, full_b),
            compensation=compare_compensation(short_a, full_a, short_b, full_b),
            growth=compare_growth(short_a, full_a, short_b, full_b),
            tech_stack=compare_tech_stack(short_a, full_a, short_b, full_b),
            hiring_process=compare_hiring_process(short_a, full_a, short_b, full_b),
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
