"""Comparator Agent — compares two companies across multiple dimensions."""

from backend.tools.comparator_tool import (
    compare_company_data,
    compare_roles,
    compare_culture,
    compare_compensation,
    compare_growth,
    compare_tech_stack,
    compare_hiring_process,
)


def run_comparator_agent(state: dict) -> dict:
    short_a = state.get("company_json_short", {})
    full_a = state.get("company_json_full", {})
    short_b = state.get("company_b_json_short", {})
    full_b = state.get("company_b_json_full", {})

    if not short_a:
        return {
            "agent_outputs": {
                "comparator_agent": {
                    "output": "No primary company data available.",
                    "comparison": None,
                }
            }
        }

    has_b = bool(short_b)

    company = compare_company_data(short_a, full_a, short_b, full_b) if has_b else {
        "company_a": {"name": short_a.get("Company Name", "Unknown"), "industry": short_a.get("Industry", ""), "strengths": "", "weaknesses": ""},
        "company_b": None,
        "industry_match": "N/A (single company)",
    }
    roles = compare_roles(short_a, full_a, short_b, full_b) if has_b else {
        "company_a_roles": short_a.get("Roles Offered", []), "company_b_roles": [],
        "common_roles": [], "summary": "Single company analysis.", "score": 0,
    }
    culture = compare_culture(short_a, full_a, short_b, full_b) if has_b else {
        "company_a": short_a.get("Culture", ""), "company_b": None, "score": 0,
    }
    comp = compare_compensation(short_a, full_a, short_b, full_b) if has_b else {
        "company_a": short_a.get("Compensation", ""), "company_b": None, "score": 0,
    }
    growth = compare_growth(short_a, full_a, short_b, full_b) if has_b else {
        "company_a": short_a.get("Growth Potential", ""), "company_b": None, "score": 0,
    }
    tech = compare_tech_stack(short_a, full_a, short_b, full_b) if has_b else {
        "company_a": short_a.get("Tech Stack", ""), "company_b": None, "score": 0,
    }
    hiring = compare_hiring_process(short_a, full_a, short_b, full_b) if has_b else {
        "company_a": short_a.get("Hiring Process", ""), "company_b": None, "score": 0,
    }

    if has_b:
        total = (roles["score"] + culture["score"] + comp["score"]
                 + growth["score"] + tech["score"] + hiring["score"])
        avg = round(total / 6)
    else:
        avg = 0

    lines = [f"**Company Comparison: {company['company_a']['name']} vs {company['company_b']['name']}**" if has_b
             else f"**Company Overview: {company['company_a']['name']}**"]
    lines.append(f"**Industry:** {company['industry_match']}")
    lines.append("")
    lines.append(f"**{company['company_a']['name']} Strengths:** {company['company_a']['strengths']}")
    if has_b:
        lines.append(f"**{company['company_b']['name']} Strengths:** {company['company_b']['strengths']}")
        lines.append("")
        lines.append(f"**Roles Common:** {', '.join(roles['common_roles']) if roles['common_roles'] else 'None'}")
        lines.append(f"**Overall Score:** {avg}/100")
    lines.append("")

    output = "\n".join(lines)

    return {
        "agent_outputs": {
            "comparator_agent": {
                "output": output,
                "company_a": company["company_a"],
                "company_b": company["company_b"],
                "roles": roles,
                "culture": culture,
                "compensation": comp,
                "growth": growth,
                "tech_stack": tech,
                "hiring_process": hiring,
                "overall_score": avg,
            }
        }
    }
