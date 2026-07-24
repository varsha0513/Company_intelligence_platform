"""Tools for comparing two companies across multiple dimensions."""

from typing import Any


def _safe(val: Any, default: str = "N/A") -> str:
    if isinstance(val, str):
        return val
    if isinstance(val, list):
        return ", ".join(str(v) for v in val)
    if isinstance(val, dict):
        return str(val)
    return default


def _score_field(a: Any, b: Any, default: int = 60) -> int:
    """Score a comparison field — higher is better."""
    has_a = bool(a)
    has_b = bool(b)
    if has_a and has_b:
        return default + 10
    if has_a or has_b:
        return default
    return default - 20


def compare_company_data(short_a: dict, full_a: dict, short_b: dict, full_b: dict) -> dict:
    name_a = short_a.get("Company Name") or full_a.get("name", "Company A")
    name_b = short_b.get("Company Name") or full_b.get("name", "Company B")
    industry_a = short_a.get("Industry") or full_a.get("industry", "Technology")
    industry_b = short_b.get("Industry") or full_b.get("industry", "Technology")
    strengths_a = _safe(short_a.get("Strengths", full_a.get("strengths", "")))
    strengths_b = _safe(short_b.get("Strengths", full_b.get("strengths", "")))
    weaknesses_a = _safe(short_a.get("Weaknesses", full_a.get("weaknesses", "")))
    weaknesses_b = _safe(short_b.get("Weaknesses", full_b.get("weaknesses", "")))

    return {
        "company_a": {"name": name_a, "industry": industry_a, "strengths": strengths_a, "weaknesses": weaknesses_a},
        "company_b": {"name": name_b, "industry": industry_b, "strengths": strengths_b, "weaknesses": weaknesses_b},
        "industry_match": "Same industry" if industry_a.lower() == industry_b.lower() else "Different industries",
    }


def compare_roles(short_a: dict, full_a: dict, short_b: dict, full_b: dict) -> dict:
    get_roles = lambda s, f: (
        s.get("Roles Offered") or f.get("roles") or f.get("Roles", [])
    )
    roles_a = get_roles(short_a, full_a)
    roles_b = get_roles(short_b, full_b)
    if isinstance(roles_a, str):
        roles_a = [r.strip() for r in roles_a.split(",")]
    if isinstance(roles_b, str):
        roles_b = [r.strip() for r in roles_b.split(",")]

    common = list(set(roles_a) & set(roles_b))
    return {
        "company_a_roles": roles_a,
        "company_b_roles": roles_b,
        "common_roles": common,
        "summary": f"Company A offers {len(roles_a)} roles, Company B offers {len(roles_b)} roles. "
                   f"{len(common)} roles overlap.",
        "score": _score_field(roles_a, roles_b),
    }


def compare_culture(short_a: dict, full_a: dict, short_b: dict, full_b: dict) -> dict:
    culture_a = short_a.get("Culture") or full_a.get("culture") or full_a.get("Company Culture", "")
    culture_b = short_b.get("Culture") or full_b.get("culture") or full_b.get("Company Culture", "")
    return {
        "company_a": _safe(culture_a, "No data"),
        "company_b": _safe(culture_b, "No data"),
        "score": _score_field(culture_a, culture_b, 70),
    }


def compare_compensation(short_a: dict, full_a: dict, short_b: dict, full_b: dict) -> dict:
    comp_a = short_a.get("Compensation") or full_a.get("compensation") or full_a.get("Compensation Range", "")
    comp_b = short_b.get("Compensation") or full_b.get("compensation") or full_b.get("Compensation Range", "")
    return {
        "company_a": _safe(comp_a, "No data"),
        "company_b": _safe(comp_b, "No data"),
        "score": _score_field(comp_a, comp_b, 75),
    }


def compare_growth(short_a: dict, full_a: dict, short_b: dict, full_b: dict) -> dict:
    growth_a = short_a.get("Growth Potential") or full_a.get("growth") or full_a.get("Growth", "")
    growth_b = short_b.get("Growth Potential") or full_b.get("growth") or full_b.get("Growth", "")
    return {
        "company_a": _safe(growth_a, "No data"),
        "company_b": _safe(growth_b, "No data"),
        "score": _score_field(growth_a, growth_b, 70),
    }


def compare_tech_stack(short_a: dict, full_a: dict, short_b: dict, full_b: dict) -> dict:
    tech_a = short_a.get("Tech Stack") or full_a.get("tech_stack") or full_a.get("Tech Stack", "")
    tech_b = short_b.get("Tech Stack") or full_b.get("tech_stack") or full_b.get("Tech Stack", "")
    return {
        "company_a": _safe(tech_a, "No data"),
        "company_b": _safe(tech_b, "No data"),
        "score": _score_field(tech_a, tech_b, 70),
    }


def compare_hiring_process(short_a: dict, full_a: dict, short_b: dict, full_b: dict) -> dict:
    hiring_a = short_a.get("Hiring Process") or full_a.get("hiring_process") or full_a.get("Hiring Process", "")
    hiring_b = short_b.get("Hiring Process") or full_b.get("hiring_process") or full_b.get("Hiring Process", "")
    return {
        "company_a": _safe(hiring_a, "No data"),
        "company_b": _safe(hiring_b, "No data"),
        "score": _score_field(hiring_a, hiring_b, 65),
    }
