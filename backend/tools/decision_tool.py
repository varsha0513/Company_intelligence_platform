"""Decision Matrix Tool — score companies across attributes and compute weighted scores.

Replicates the logic from frontend src/lib/decisionMatrix.ts:
- extractCompanyScores: scores a company profile across 13 attributes (1-10)
- computeWeightedScore: weighted average across attributes
"""

from typing import Optional


def _parse_grade(value) -> Optional[int]:
    if value is None:
        return None
    s = str(value).strip().lower()

    score_map = {
        "excellent": 10, "outstanding": 10, "very high": 9, "high": 8,
        "above average": 7, "good": 6, "average": 5, "moderate": 5,
        "below average": 4, "low": 3, "very low": 2, "poor": 2, "minimal": 1,
    }
    for k, v in score_map.items():
        if k in s:
            return v

    cleaned = "".join(c for c in s if c.isdigit() or c == ".")
    if cleaned:
        num = float(cleaned)
        if num >= 90: return 10
        if num >= 75: return 8
        if num >= 60: return 6
        if num >= 40: return 4
        if num >= 20: return 2
        return 1
    return None


def _avg_numeric(*vals) -> int:
    nums = []
    for v in vals:
        if v is None:
            continue
        cleaned = "".join(c for c in str(v) if c.isdigit() or c == ".")
        if cleaned:
            nums.append(float(cleaned))
    if not nums:
        return 5
    return round(sum(nums) / len(nums))


def _count_positive(*vals) -> int:
    positive = 0
    for v in vals:
        if v is None:
            continue
        s = str(v).lower()
        if any(kw in s for kw in ("yes", "strong", "high", "good", "excellent", "extensive", "supportive", "robust", "available")):
            positive += 1
    if positive == 0:
        return 3
    return min(10, positive * 2 + 3)


def _list_score(key: str, profile: dict) -> int:
    v = profile.get(key)
    if v is None:
        return 5
    items = [x for x in str(v).replace("\n", "|").split("|") if x.strip()]
    return min(10, max(1, len(items) + 3))


def _grade_average(profile: dict, *keys: str) -> Optional[int]:
    grades = [_parse_grade(profile.get(k)) for k in keys]
    grades = [g for g in grades if g is not None]
    if not grades:
        return None
    return round(sum(grades) / len(grades))


ATTRIBUTES = [
    ("learning", "Learning", ["training_spend", "learning_culture", "onboarding_quality",
                               "mentorship_availability", "cross_functional_exposure"]),
    ("salary", "Salary Potential", ["annual_revenue", "yoy_growth_rate", "valuation",
                                     "profitability_status", "bonus_predictability"]),
    ("brand", "Brand Reputation", ["brand_value", "brand_sentiment_score", "external_recognition",
                                    "glassdoor_rating", "indeed_rating", "google_rating"]),
    ("workLife", "Work Life Balance", ["burnout_risk", "typical_hours", "weekend_work",
                                        "psychological_safety", "work_culture_summary",
                                        "diversity_inclusion_score", "ethical_standards"]),
    ("remote", "Remote Flexibility", ["remote_policy_details", "flexibility_level", "location_centrality"]),
    ("careerGrowth", "Career Growth", ["internal_mobility", "promotion_clarity", "role_clarity",
                                        "early_ownership", "work_impact", "exit_opportunities",
                                        "skill_relevance"]),
    ("tech", "Technology Exposure", ["tech_adoption_rating", "ai_ml_adoption_level",
                                      "r_and_d_investment", "cybersecurity_posture"]),
    ("innovation", "Innovation", ["innovation_roadmap", "unique_differentiators",
                                   "competitive_advantages", "r_and_d_investment"]),
    ("global", "Global Exposure", ["global_exposure", "office_count", "operating_countries"]),
    ("benefits", "Benefits", ["esops_incentives", "family_health_insurance", "leave_policy",
                               "lifestyle_benefits", "relocation_support"]),
    ("stability", "Job Stability", ["employee_size", "layoff_history", "churn_rate",
                                     "crisis_behavior", "incorporation_year"]),
]

DEFAULT_WEIGHTS: dict[str, int] = {key: 5 for key, _, _ in ATTRIBUTES}


def extract_company_scores(profile: dict) -> dict[str, int]:
    """Score a company profile across all 13 attributes (returns 1-10 per attribute)."""
    scores: dict[str, int] = {}
    for key, label, fields in ATTRIBUTES:
        grade = _grade_average(profile, *fields)
        if grade is None:
            if key == "workLife":
                grade = _count_positive(
                    profile.get("work_culture_summary"),
                    profile.get("psychological_safety"),
                    profile.get("diversity_inclusion_score"),
                )
            elif key == "remote":
                grade = _count_positive(
                    profile.get("remote_policy_details"),
                    profile.get("flexibility_level"),
                )
            elif key == "global":
                ops = profile.get("operating_countries")
                if ops:
                    countries = len(str(ops).split(","))
                    grade = min(10, max(1, countries * 2))
                else:
                    grade = 5
            elif key == "benefits":
                filled = sum(1 for f in ["esops_incentives", "family_health_insurance",
                                          "leave_policy", "lifestyle_benefits", "relocation_support"]
                             if profile.get(f) is not None)
                grade = min(10, max(1, filled * 2 + 2))
            elif key == "salary":
                grade = _avg_numeric(profile.get("annual_revenue"), profile.get("valuation"))
            elif key == "stability":
                grade = _avg_numeric(profile.get("employee_size"))
            else:
                grade = _list_score(key.replace("_", "."), profile)
        scores[key] = grade
    return scores


def compute_weighted_score(company_scores: dict[str, int], weights: dict[str, int]) -> float:
    """Compute weighted average score."""
    numerator = 0
    denominator = 0
    for key, _, _ in ATTRIBUTES:
        w = weights.get(key, 5)
        if w == 0:
            continue
        numerator += w * company_scores.get(key, 5)
        denominator += w
    if denominator == 0:
        return 0.0
    return numerator / denominator
