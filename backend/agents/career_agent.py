"""Career Recommendation Agent — recommends roles and career paths based on resume."""

from backend.tools.resume_tool import extract_skills_from_text, extract_experience_years
from backend.tools.skill_tool import get_required_skills_for_role


CAREER_ROLES = [
    "Software Engineer",
    "Data Scientist",
    "Product Manager",
    "DevOps Engineer",
    "Machine Learning Engineer",
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Cloud Engineer",
    "Cybersecurity Analyst",
    "Data Engineer",
    "AI Engineer",
    "QA Engineer",
    "Mobile Developer",
    "Systems Architect",
]


def run_career_agent(state: dict) -> dict:
    resume_text = state.get("resume_text", "")
    resume_data = state.get("resume_data", {})

    skills = resume_data.get("skills", []) if resume_data else (
        extract_skills_from_text(resume_text) if resume_text else []
    )
    experience = resume_data.get("experience_years", 0) if resume_data else (
        extract_experience_years(resume_text) if resume_text else 0
    )

    if not skills:
        return {
            "agent_outputs": {
                "career_agent": {
                    "output": "No skills detected. Please upload a resume.",
                    "recommended_role": None,
                }
            }
        }

    # Match skills to roles
    role_scores = []
    for role in CAREER_ROLES:
        required = get_required_skills_for_role(role)
        matched = [s for s in skills if s.lower() in [r.lower() for r in required]]
        score = round(len(matched) / max(len(required), 1) * 100, 1)
        role_scores.append({"role": role, "score": score, "matched_skills": matched})

    role_scores.sort(key=lambda x: x["score"], reverse=True)
    top_role = role_scores[0] if role_scores else {"role": "Software Engineer", "score": 0, "matched_skills": []}

    lines = [
        f"**Recommended Role:** {top_role['role']}",
        f"**Match Score:** {top_role['score']}%",
        f"**Matched Skills:** {', '.join(top_role['matched_skills']) if top_role['matched_skills'] else 'None'}",
        "",
        "**Other Suitable Roles:**",
    ]
    for r in role_scores[1:4]:
        if r["score"] > 0:
            lines.append(f"- {r['role']} ({r['score']}% match)")

    output = "\n".join(lines)

    return {
        "recommended_role": top_role,
        "agent_outputs": {
            "career_agent": {
                "output": output,
                "recommended_role": top_role,
                "all_roles": role_scores,
            }
        }
    }
