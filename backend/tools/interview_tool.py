"""Tools for interview preparation — rounds, duration, tips, FAQs, and resources."""

from typing import Optional


COMPANY_ROUNDS: dict[str, list[dict]] = {
    "Google": [
        {"round": "Online Assessment", "duration_minutes": 120, "topics": ["DSA", "System Design"]},
        {"round": "Phone Screen", "duration_minutes": 45, "topics": ["Algorithms", "Problem Solving"]},
        {"round": "On-Site (4-5 rounds)", "duration_minutes": 270, "topics": ["DSA", "System Design", "Behavioral"]},
    ],
    "Microsoft": [
        {"round": "Online Assessment", "duration_minutes": 90, "topics": ["DSA", "Coding"]},
        {"round": "Phone Screen", "duration_minutes": 45, "topics": ["Technical", "Problem Solving"]},
        {"round": "Final Round (4 rounds)", "duration_minutes": 240, "topics": ["DSA", "System Design", "Behavioral"]},
    ],
    "Amazon": [
        {"round": "Online Assessment", "duration_minutes": 105, "topics": ["DSA", "Work Simulation"]},
        {"round": "Phone Screen", "duration_minutes": 60, "topics": ["Algorithms", "Leadership Principles"]},
        {"round": "On-Site (4-5 rounds)", "duration_minutes": 300, "topics": ["DSA", "System Design", "LP", "Behavioral"]},
    ],
    "default": [
        {"round": "Online Assessment", "duration_minutes": 90, "topics": ["Aptitude", "Coding"]},
        {"round": "Technical Round 1", "duration_minutes": 60, "topics": ["DSA", "Problem Solving"]},
        {"round": "Technical Round 2", "duration_minutes": 60, "topics": ["System Design", "Domain Knowledge"]},
        {"round": "HR Round", "duration_minutes": 30, "topics": ["Behavioral", "Communication"]},
    ],
}


def get_interview_rounds(company_name: str) -> list[dict]:
    return COMPANY_ROUNDS.get(company_name, COMPANY_ROUNDS["default"])


def calculate_total_duration(rounds: list[dict]) -> int:
    return sum(r.get("duration_minutes", 0) for r in rounds)


def get_common_mistakes() -> list[str]:
    return [
        "Not researching the company before the interview",
        "Giving vague answers without specific examples",
        "Ignoring behavioral questions and soft skills",
        "Failing to ask thoughtful questions at the end",
        "Poor time management during coding rounds",
        "Not practicing on a whiteboard / plain text editor",
        "Overlooking system design fundamentals",
        "Not tailoring responses to the job role",
    ]


def get_faqs(company_name: str) -> list[dict]:
    faqs = {
        "Google": [
            {"q": "Does Google prefer LeetCode-style questions?", "a": "Yes, Google focuses heavily on DSA and algorithmic problem solving. Practice medium/hard LeetCode problems."},
            {"q": "How important is system design for freshers?", "a": "Less important for freshers, but basic understanding of scalability and distributed systems helps."},
            {"q": "How many rounds are there typically?", "a": "OA → Phone Screen → 4-5 On-Site rounds including lunch."},
        ],
        "Microsoft": [
            {"q": "Does Microsoft ask LeetCode-style questions?", "a": "Yes, but they also focus on problem-solving approach and optimization discussions."},
            {"q": "What is the dress code for interviews?", "a": "Business casual is recommended for on-site rounds."},
            {"q": "How long is the hiring process?", "a": "2-4 weeks typically from OA to offer decision."},
        ],
        "Amazon": [
            {"q": "What are Amazon Leadership Principles?", "a": "16 principles like Customer Obsession, Ownership, Hire and Develop the Best. Prepare 2-3 STAR stories per principle."},
            {"q": "How many rounds for SDE-1?", "a": "OA → Phone Screen → 4-5 On-Site rounds heavily focused on LPs."},
            {"q": "Is the work simulation assessment important?", "a": "Very important — it tests how you prioritize tasks and make decisions."},
        ],
    }
    return faqs.get(company_name, [
        {"q": "What topics should I focus on?", "a": "Focus on DSA, core CS fundamentals, and the company's tech stack."},
        {"q": "How should I prepare for HR round?", "a": "Prepare answers about your strengths, weaknesses, projects, and why you want to join."},
        {"q": "How long does the process take?", "a": "Typically 2-4 weeks from application to offer."},
    ])


def get_company_interview_process(short: dict) -> str:
    name = short.get("Company Name", short.get("company_name", ""))
    rounds = get_interview_rounds(name)
    parts = [f"**{r['round']}** — {r['duration_minutes']} min" for r in rounds]
    return "\n".join(parts) if parts else "Process details not available."


def get_common_interview_questions(short: dict) -> list[str]:
    name = short.get("Company Name", short.get("company_name", ""))
    faqs = get_faqs(name)
    return [f"{f['q']} — {f['a']}" for f in faqs]


def get_interview_tips() -> list[str]:
    return get_common_mistakes()


DIFFICULTY_MAP: dict[str, int] = {
    "Google": 8, "Microsoft": 7, "Amazon": 8,
}


def estimate_interview_difficulty(short: dict) -> int:
    name = short.get("Company Name", short.get("company_name", ""))
    return DIFFICULTY_MAP.get(name, 6)


def get_passing_probability(short: dict, resume_text: str = "") -> dict:
    name = short.get("Company Name", short.get("company_name", ""))
    difficulty = estimate_interview_difficulty(short)
    has_text = bool(resume_text.strip())
    base_chance = 65 if has_text else 45
    adjusted = base_chance - (difficulty * 3)
    return {
        "probability": max(10, min(95, adjusted)),
        "difficulty": difficulty,
        "based_on_resume": has_text,
    }


def get_resources(company_name: str, role: Optional[str] = None) -> list[str]:
    resources = [
        "LeetCode company-specific problem set",
        "Glassdoor interview experiences",
        "YouTube mock interviews by company",
    ]
    if company_name == "Google":
        resources.extend([
            "Google's 'Cracking the Coding Interview' official prep",
            "Google Tech Dev Guide",
        ])
    elif company_name == "Microsoft":
        resources.extend([
            "Microsoft Learn interview prep",
            "Explore Microsoft blog",
        ])
    elif company_name == "Amazon":
        resources.extend([
            "Amazon's interview prep site",
            "LP STAR method guide",
        ])
    if role:
        resources.append(f"Role-specific: {role} interview questions on LeetCode")
    return resources
