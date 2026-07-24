"""Decision Agent — scores a company across 13 attributes using the decision matrix.

Wraps extract_company_scores and compute_weighted_score from backend/tools/decision_tool.py.
"""

from backend.tools.decision_tool import (
    extract_company_scores,
    compute_weighted_score,
    DEFAULT_WEIGHTS,
)


def run_decision_agent(state: dict) -> dict:
    company_data = state.get("company_data", {})
    company_name = company_data.get("company_name", company_data.get("name", "Unknown"))

    if not company_data:
        return {
            "agent_outputs": {
                "decision_agent": {
                    "output": "No company data available for decision matrix analysis.",
                    "scores": None,
                    "weighted_score": 0,
                }
            }
        }

    scores = extract_company_scores(company_data)
    weighted = round(compute_weighted_score(scores, DEFAULT_WEIGHTS), 1)

    lines = [
        f"**Decision Matrix for {company_name}**",
        "",
        "**Attribute Scores (1-10):**",
    ]
    sorted_attrs = sorted(
        [(score, key) for key, score in scores.items()],
        reverse=True,
    )
    for score_val, key in sorted_attrs:
        label_map = {
            "learning": "Learning", "salary": "Salary Potential", "brand": "Brand Reputation",
            "workLife": "Work Life Balance", "remote": "Remote Flexibility",
            "careerGrowth": "Career Growth", "tech": "Technology Exposure",
            "innovation": "Innovation", "global": "Global Exposure",
            "benefits": "Benefits", "stability": "Job Stability",
        }
        label = label_map.get(key, key)
        bar = "█" * score_val + "░" * (10 - score_val)
        lines.append(f"- {label}: {score_val}/10 {bar}")

    lines.append("")
    lines.append(f"**Weighted Overall Score:** {weighted}/10")

    output = "\n".join(lines)

    return {
        "decision_matrix": {
            "scores": scores,
            "weighted_score": weighted,
            "weights": DEFAULT_WEIGHTS,
        },
        "agent_outputs": {
            "decision_agent": {
                "output": output,
                "scores": scores,
                "weighted_score": weighted,
                "weights": DEFAULT_WEIGHTS,
            }
        },
    }
