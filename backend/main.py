"""FastAPI main application — routes and middleware."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.api.chat import router as chat_router
from backend.api.resume import router as resume_router
from backend.api.interview import router as interview_router
from backend.api.career import router as career_router
from backend.api.compare import router as compare_router
from backend.api.companies import router as companies_router
from backend.api.observability import router as observability_router

app = FastAPI(
    title="Placement Intelligence API",
    description="LangGraph multi-agent orchestration for placement insights",
    version="2.0.0",
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(chat_router)
app.include_router(resume_router)
app.include_router(interview_router)
app.include_router(career_router)
app.include_router(compare_router)
app.include_router(companies_router)
app.include_router(observability_router)


@app.get("/")
async def root():
    return {
        "service": "Placement Intelligence API",
        "version": "2.0.0",
        "endpoints": {
            "POST /chat": "LangGraph multi-agent orchestration",
            "GET /companies": "List companies (Supabase-backed)",
            "GET /companies/{id}": "Company detail (Supabase-backed)",
            "POST /resume/analyze": "Standalone resume analysis",
            "POST /interview": "Standalone interview preparation",
            "POST /career": "Standalone career recommendations",
            "POST /compare": "Standalone company comparison",
            "GET /graph/status": "Graph execution status",
            "GET /graph/logs": "Agent execution logs",
            "GET /graph/stats": "Execution statistics",
            "POST /graph/logs/clear": "Clear logs",
        },
    }
