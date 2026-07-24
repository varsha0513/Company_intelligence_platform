"""GET /companies endpoints — list and fetch companies from Supabase."""

from fastapi import APIRouter, HTTPException

from backend.tools.supabase_tool import list_companies, get_company_by_id, get_company_json_full, get_company_data, get_company_json_short

router = APIRouter()


@router.get("/companies")
async def companies_list():
    data = list_companies()
    return {"companies": data, "count": len(data)}


@router.get("/companies/{company_id}")
async def company_detail(company_id: int):
    data = get_company_by_id(company_id)
    if not data:
        raise HTTPException(status_code=404, detail="Company not found")
    name = data.get("company_name", "")
    return {
        **data,
        "json_short": get_company_json_short(name),
        "json_full": get_company_json_full(name),
    }
