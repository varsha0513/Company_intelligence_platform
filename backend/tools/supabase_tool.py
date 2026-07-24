"""Supabase tools — real database queries with mock fallback for development."""

import os
from typing import Optional, Any
from dotenv import load_dotenv

load_dotenv()

_SUPABASE_URL: str = ""
_SUPABASE_KEY: str = ""
_SUPABASE_CLIENT: Any = None


def _get_env(key: str, alt_key: str = "") -> str:
    """Read env var, checking an alternative name if the primary is empty."""
    val = os.getenv(key, "")
    if not val and alt_key:
        val = os.getenv(alt_key, "")
    return val

# Companies data — exhaustive collection from the database
COMPANIES_DATA: dict[str, dict] = {
    "Google": {
        "company_name": "Google",
        "industry": "Technology",
        "roles": ["Software Engineer", "Data Scientist", "Product Manager", "Cloud Engineer", "AI Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer"],
        "skills_required": ["Python", "Java", "C++", "Data Structures", "Algorithms", "Machine Learning", "SQL", "System Design", "Distributed Systems", "Go"],
    },
    "Microsoft": {
        "company_name": "Microsoft",
        "industry": "Technology",
        "roles": ["Software Engineer", "Data Scientist", "Product Manager", "Cloud Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer", "DevOps Engineer"],
        "skills_required": ["C#", "Python", "Java", "Azure", "Data Structures", "Algorithms", "SQL", "System Design", ".NET", "TypeScript"],
    },
    "Amazon": {
        "company_name": "Amazon",
        "industry": "Technology",
        "roles": ["Software Engineer", "Data Scientist", "Product Manager", "Cloud Engineer", "Machine Learning Engineer", "Frontend Developer", "Backend Developer"],
        "skills_required": ["Java", "Python", "AWS", "Data Structures", "Algorithms", "System Design", "SQL", "Distributed Systems", "Leadership Principles", "OOPS"],
    },
}


def _initialize_supabase():
    global _SUPABASE_CLIENT, _SUPABASE_URL, _SUPABASE_KEY
    _SUPABASE_URL = _get_env("SUPABASE_URL", "VITE_SUPABASE_URL")
    _SUPABASE_KEY = _get_env("SUPABASE_KEY", "VITE_SUPABASE_ANON_KEY")
    if _SUPABASE_URL and _SUPABASE_KEY and not _SUPABASE_CLIENT:
        try:
            from supabase import create_client
            _SUPABASE_CLIENT = create_client(_SUPABASE_URL, _SUPABASE_KEY)
        except Exception:
            _SUPABASE_CLIENT = None
    return _SUPABASE_CLIENT is not None


def _query_supabase(table: str, column: str, value: Any) -> list[dict]:
    """Query Supabase table, returning empty list on failure."""
    if not _initialize_supabase():
        return []
    try:
        resp = _SUPABASE_CLIENT.table(table).select("*").eq(column, value).execute()
        return resp.data or []
    except Exception:
        return []


def is_connected() -> bool:
    """Check whether the Supabase client is connected."""
    return _initialize_supabase()


def get_company_data(company_name: str) -> dict:
    """Get company data by name — tries Supabase, falls back to hardcoded data."""
    results = _query_supabase("companies", "company_name", company_name)
    if results:
        return dict(results[0])
    return dict(COMPANIES_DATA.get(company_name, {}))


def get_company_by_id(company_id: int) -> dict:
    """Get company data by numeric ID — tries Supabase, falls back to mock."""
    results = _query_supabase("companies", "id", company_id)
    if results:
        return dict(results[0])
    for data in COMPANIES_DATA.values():
        if data.get("id") == company_id:
            return dict(data)
    return {}


def list_companies() -> list[dict]:
    """List all companies in frontend-ready format."""
    results = _query_supabase("companies", "is_active", True)
    if results:
        return [
            {
                "companyId": r.get("id", i),
                "companyName": r.get("company_name", ""),
                "logoUrl": r.get("logo_url", ""),
            }
            for i, r in enumerate(results)
        ]
    return [
        {"companyId": i, "companyName": name, "logoUrl": ""}
        for i, name in enumerate(COMPANIES_DATA.keys())
    ]


def get_all_company_names() -> list[str]:
    """Get all available company names."""
    results = _query_supabase("companies", "is_active", True)
    if results:
        return [r.get("company_name", "") for r in results if r.get("company_name")]
    return list(COMPANIES_DATA.keys())


def search_companies(query: str) -> list[dict]:
    """Search companies by name — tries Supabase, falls back to hardcoded."""
    results = _query_supabase("companies", "is_active", True)
    if results:
        q = query.lower()
        return [r for r in results if q in r.get("company_name", "").lower()]
    q = query.lower()
    return [v for k, v in COMPANIES_DATA.items() if q in k.lower()]


def get_company_roles(company_name: str) -> list[str]:
    data = get_company_data(company_name)
    roles = data.get("roles", data.get("Roles Offered", []))
    if isinstance(roles, str):
        return [r.strip() for r in roles.split(",")]
    return roles


def get_company_json_short(company_name: str) -> dict:
    """Return the short-format company JSON used in prompts."""
    data = get_company_data(company_name)
    return {
        "Company Name": data.get("company_name", company_name),
        "Industry": data.get("industry", data.get("Industry", "Technology")),
        "Roles Offered": get_company_roles(company_name),
        "Skills Required": data.get("skills_required", data.get("Skills", [])),
        "Culture": data.get("culture", data.get("Culture", "")),
        "Compensation": data.get("compensation", data.get("Compensation Range", "")),
        "Growth Potential": data.get("growth", data.get("Growth", "")),
        "Tech Stack": data.get("tech_stack", data.get("Tech Stack", "")),
        "Hiring Process": data.get("hiring_process", data.get("Hiring Process", "")),
    }


def get_company_json_full(company_name: str) -> dict:
    """Return full company details."""
    return get_company_data(company_name)
