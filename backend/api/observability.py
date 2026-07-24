"""Graph status and observability endpoints."""

from fastapi import APIRouter
from backend.observability.logger import get_logs, get_stats, clear_logs

router = APIRouter()


@router.get("/graph/status")
async def graph_status():
    """Get the current graph execution status."""
    stats = get_stats()
    return {
        "status": "running",
        "total_executions": stats["total_calls"],
        "agents": stats["agents"],
        "is_healthy": stats["total_errors"] == 0,
    }


@router.get("/graph/logs")
async def graph_logs(limit: int = 50, offset: int = 0):
    """Get recent agent execution logs."""
    logs = get_logs(limit=limit, offset=offset)
    return {"logs": logs, "count": len(logs)}


@router.get("/graph/stats")
async def graph_stats():
    """Get aggregate execution statistics."""
    return get_stats()


@router.post("/graph/logs/clear")
async def clear_graph_logs():
    """Clear all execution logs and stats."""
    clear_logs()
    return {"status": "cleared"}
