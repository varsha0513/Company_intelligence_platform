"""Skill Intelligence Agent — analyzes skill gaps and creates learning roadmaps."""

from backend.tools.skill_tool import (
    get_required_skills_for_role,
    analyze_skill_gap,
    generate_skill_roadmap,
    get_skill_resources,
)


def run_skill_agent(state: dict) -> dict:
    resume_data = state.get("resume_data", {})
    resume_text = state.get("resume_text", "")
    company_data = state.get("company_data", {})
    short = state.get("company_json_short", {})
    role = state.get("recommended_role")

    resume_skills = resume_data.get("skills", []) if resume_data else []
    target_role = (role or {}).get("title") or (company_data or {}).get("short_json", {}).get("target_role", "Software Engineer")
    required = get_required_skills_for_role(target_role)

    if not resume_skills and resume_text:
        from backend.tools.resume_tool import extract_skills_from_text
        resume_skills = extract_skills_from_text(resume_text)

    gaps = analyze_skill_gap(resume_skills, required)
    roadmap = generate_skill_roadmap(gaps, target_role)
    resources = get_skill_resources(gaps)

    if gaps:
        gap_lines = [f"- **{g.get('skill')}** (priority: {g.get('priority', 'medium')})" for g in gaps]
        gaps_output = "**Skill Gaps:**\n" + "\n".join(gap_lines)
    else:
        gaps_output = "No critical skill gaps detected."

    if roadmap:
        roadmap_lines = [f"- **{r.get('week')}**: {r.get('focus', '')}" for r in roadmap]
        roadmap_output = "**Learning Roadmap:**\n" + "\n".join(roadmap_lines)
    else:
        roadmap_output = ""

    lines = [f"**Target Role:** {target_role}", gaps_output]
    if roadmap_output:
        lines.append(roadmap_output)
    if resources:
        res_lines = [f"- [{r.get('name', '')}]({r.get('url', '#')}) - {r.get('description', '')}" for r in resources[:3]]
        lines.append("**Resources:**\n" + "\n".join(res_lines))

    output = "\n\n".join(lines)

    return {
        "agent_outputs": {
            "skill_intelligence_agent": {
                "output": output,
                "required_skills": required,
                "missing_skills": [g["skill"] for g in gaps],
                "roadmap": roadmap,
                "resources": resources,
            }
        }
    }
