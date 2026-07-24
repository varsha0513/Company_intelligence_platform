"""Interview Journey Agent — generates interview preparation for a target company and role."""

from backend.tools.interview_tool import (
    get_interview_rounds,
    calculate_total_duration,
    get_common_mistakes,
    get_faqs,
    get_resources,
)
from backend.tools.resume_tool import extract_skills_from_text
from backend.tools.skill_tool import get_required_skills_for_role


def run_interview_agent(state: dict) -> dict:
    company_name = ""
    company = state.get("current_company")
    if company:
        company_name = company.get("company_name", company.get("name", ""))

    company_data = state.get("company_data", {})
    if not company_name and company_data:
        company_name = company_data.get("company_name", company_data.get("name", ""))

    role = state.get("role_match", {}) or {}
    role_name = role.get("role", role.get("preferred_role", ""))

    resume_text = state.get("resume_text", "")
    resume_data = state.get("resume_data", {})
    skills = resume_data.get("skills", []) if resume_data else (
        extract_skills_from_text(resume_text) if resume_text else []
    )
    if role_name:
        required_for_role = get_required_skills_for_role(role_name)
    else:
        required_for_role = []

    rounds = get_interview_rounds(company_name)
    total_duration = calculate_total_duration(rounds)
    mistakes = get_common_mistakes()
    faqs = get_faqs(company_name)
    resources = get_resources(company_name, role_name)

    gap_skills = [s for s in required_for_role if s.lower() not in [x.lower() for x in skills]]
    prep_topics = list(set(required_for_role) | {"DSA", "Core CS Subjects", "System Design Basics"})

    lines = [
        f"**Interview Preparation for {company_name}**",
        "",
        f"**Total Estimated Duration:** {total_duration} minutes ({round(total_duration/60, 1)} hours)",
        "",
        "**Interview Rounds:**",
    ]
    for r in rounds:
        topics_str = ", ".join(r.get("topics", []))
        lines.append(f"- {r['round']} ({r['duration_minutes']} min) — {topics_str}")

    lines.append("")
    lines.append("**Common Mistakes to Avoid:**")
    for m in mistakes:
        lines.append(f"- {m}")

    lines.append("")
    lines.append("**Frequently Asked Questions:**")
    for faq in faqs:
        lines.append(f"- *Q:* {faq['q']}")
        lines.append(f"  *A:* {faq['a']}")

    lines.append("")
    lines.append("**Recommended Resources:**")
    for r in resources:
        lines.append(f"- {r}")

    if gap_skills:
        lines.append("")
        lines.append("**Skill Gaps to Address:**")
        for s in gap_skills:
            lines.append(f"- {s}")

    output = "\n".join(lines)

    return {
        "agent_outputs": {
            "interview_journey_agent": {
                "output": output,
                "rounds": rounds,
                "total_duration_minutes": total_duration,
                "common_mistakes": mistakes,
                "faqs": faqs,
                "resources": resources,
                "skill_gaps": gap_skills,
                "preparation_topics": prep_topics,
            }
        }
    }
