"""Tools for company data extraction and analysis."""


def get_company_overview(short: dict, full: dict) -> str:
    name = short.get("Company Name") or short.get("name") or full.get("name", "this company")
    industry = short.get("Industry") or full.get("industry", "Technology")
    location = short.get("Location") or full.get("location", "Various locations")
    return f"**{name}** operates in the **{industry}** sector with offices in {location}."


def get_company_culture(short: dict, full: dict) -> str:
    culture = short.get("Culture") or full.get("culture") or full.get("Company Culture")
    if culture:
        return f"**Culture:** {culture}"
    return "Culture details not available."


def get_company_hiring_process(query: str, short: dict, full: dict) -> str:
    process = short.get("Hiring Process") or full.get("hiring_process") or full.get("Hiring Process")
    if process:
        return f"**Hiring Process:** {process}"
    return "Hiring process details not available."


def get_company_tech_stack(short: dict, full: dict) -> str:
    tech = short.get("Tech Stack") or full.get("tech_stack") or full.get("Tech Stack")
    if tech:
        stack = tech if isinstance(tech, str) else ", ".join(tech)
        return f"**Tech Stack:** {stack}"
    return "Tech stack details not available."


def get_company_roles(short: dict, full: dict) -> str:
    roles = short.get("Roles Offered") or full.get("roles") or full.get("Roles")
    if roles:
        roles_str = roles if isinstance(roles, str) else ", ".join(roles)
        return f"**Roles Offered:** {roles_str}"
    return "Role details not available."


def get_company_past_placements(full: dict) -> str:
    placements = full.get("placements") or full.get("Past Placements")
    if placements:
        if isinstance(placements, str):
            return f"**Past Placements:** {placements}"
        placement_lines = []
        for p in placements if isinstance(placements, list) else [placements]:
            placement_lines.append(f"- {p}")
        return "**Past Placements:**\n" + "\n".join(placement_lines)
    return ""
