"""Company Research Agent — analyzes company data for placement insights."""

from backend.tools.company_tool import (
    get_company_overview,
    get_company_culture,
    get_company_hiring_process,
    get_company_tech_stack,
    get_company_roles,
    get_company_past_placements,
)


def run_company_agent(state: dict) -> dict:
    company = state.get("company_data") or {}
    query = state.get("query", "")
    short = state.get("company_json_short", {}) or company.get("short_json", {})
    full = state.get("company_json_full", {}) or company.get("full_json", {})

    overview = get_company_overview(short, full)
    culture = get_company_culture(short, full)
    hiring = get_company_hiring_process(query, short, full)
    tech = get_company_tech_stack(short, full)
    roles = get_company_roles(short, full)
    placements = get_company_past_placements(full)

    output_parts = [overview, culture, hiring, tech, roles, placements]
    output = "\n\n".join(p for p in output_parts if p and p != "Data not available.")

    return {
        "agent_outputs": {
            "company_research_agent": {
                "output": output,
                "overview": overview,
                "culture": culture,
                "hiring": hiring,
                "tech_stack": tech,
                "roles": roles,
                "placements": placements,
            }
        }
    }
