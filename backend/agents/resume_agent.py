"""Resume Analysis Agent — evaluates resume quality, extracts skills, suggests improvements."""

from backend.tools.resume_tool import (
    extract_skills_from_text,
    score_resume,
    analyze_resume_structure,
    extract_experience_years,
    get_resume_improvement_suggestions,
)


def run_resume_agent(state: dict) -> dict:
    resume_text = state.get("resume_text", "")
    if not resume_text:
        return {"agent_outputs": {"resume_research_agent": {"output": "No resume provided.", "score": 0}}}

    skills = extract_skills_from_text(resume_text)
    score_data = score_resume(resume_text)
    structure = analyze_resume_structure(resume_text)
    experience = extract_experience_years(resume_text)
    suggestions = get_resume_improvement_suggestions(resume_text)

    lines = [
        f"**Resume Score:** {score_data['score']}/100",
        f"**Word Count:** {score_data['word_count']}",
        f"**Skills Found:** {', '.join(skills) if skills else 'None detected'}",
        f"**Experience:** ~{experience} year(s)",
        f"**Structure:** {structure.get('summary', 'Standard resume')}",
    ]
    if suggestions:
        lines.append("**Suggestions for Improvement:**")
        lines.extend(f"- {s}" for s in suggestions)

    output = "\n\n".join(lines)

    return {
        "agent_outputs": {
            "resume_research_agent": {
                "output": output,
                "score": score_data["score"],
                "skills": skills,
                "experience_years": experience,
                "suggestions": suggestions,
            }
        }
    }
