"""Observability logger for tracking agent execution."""

import time
import threading
from typing import Any
from datetime import datetime
from collections import defaultdict

_lock = threading.Lock()
_execution_logs: list[dict] = []
_run_stats: dict[str, dict] = defaultdict(lambda: {"count": 0, "total_time": 0.0, "errors": 0})
_run_counter = 0


def log_agent_execution(
    run_id: str,
    agent: str,
    input_snapshot: dict | str,
    output_snapshot: Any,
    execution_time: float,
    error: str | None = None,
) -> None:
    with _lock:
        global _run_counter
        _run_counter += 1
        entry = {
            "id": _run_counter,
            "run_id": run_id,
            "agent": agent,
            "input": input_snapshot if isinstance(input_snapshot, dict) else {"query": str(input_snapshot)[:200]},
            "output": output_snapshot if isinstance(output_snapshot, dict) else {"result": str(output_snapshot)[:200]},
            "execution_time": execution_time,
            "error": error,
            "timestamp": datetime.utcnow().isoformat(),
        }
        _execution_logs.append(entry)

        stat = _run_stats[agent]
        stat["count"] += 1
        stat["total_time"] += execution_time
        if error:
            stat["errors"] += 1


def get_logs(limit: int = 50, offset: int = 0) -> list[dict]:
    with _lock:
        return _execution_logs[-limit - offset:-offset if offset > 0 else None][::-1]


def get_stats() -> dict:
    with _lock:
        stats = {}
        for agent, data in _run_stats.items():
            avg_time = round(data["total_time"] / data["count"], 3) if data["count"] else 0
            stats[agent] = {
                "count": data["count"],
                "total_time": round(data["total_time"], 3),
                "avg_time": avg_time,
                "errors": data["errors"],
            }
        return {
            "agents": stats,
            "total_calls": sum(d["count"] for d in _run_stats.values()),
            "total_errors": sum(d["errors"] for d in _run_stats.values()),
        }


def clear_logs() -> None:
    with _lock:
        _execution_logs.clear()
        _run_stats.clear()
