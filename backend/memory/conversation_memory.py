"""Per-company conversation memory with optional file persistence."""

import json
import os
from typing import Optional
from datetime import datetime

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "conversations")
MAX_HISTORY = 50

_in_memory_store: dict[str, list[dict]] = {}


def _company_file(company_id: str) -> str:
    os.makedirs(DATA_DIR, exist_ok=True)
    return os.path.join(DATA_DIR, f"{company_id}.json")


def _load_from_disk(company_id: str) -> list[dict]:
    path = _company_file(company_id)
    if not os.path.exists(path):
        return []
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return []


def _save_to_disk(company_id: str, messages: list[dict]) -> None:
    try:
        with open(_company_file(company_id), "w", encoding="utf-8") as f:
            json.dump(messages, f, indent=2)
    except OSError:
        pass


def get_history(company_id: Optional[str]) -> list[dict]:
    if not company_id:
        return []
    if company_id not in _in_memory_store:
        _in_memory_store[company_id] = _load_from_disk(company_id)
    return _in_memory_store.get(company_id, [])


def add_message(company_id: Optional[str], role: str, content: str) -> None:
    if not company_id:
        return
    if company_id not in _in_memory_store:
        _in_memory_store[company_id] = _load_from_disk(company_id)
    _in_memory_store[company_id].append({
        "role": role,
        "content": content,
        "timestamp": datetime.utcnow().isoformat(),
    })
    if len(_in_memory_store[company_id]) > MAX_HISTORY:
        _in_memory_store[company_id] = _in_memory_store[company_id][-MAX_HISTORY:]
    _save_to_disk(company_id, _in_memory_store[company_id])


def clear_history(company_id: Optional[str]) -> None:
    if not company_id:
        return
    _in_memory_store.pop(company_id, None)
    path = _company_file(company_id)
    if os.path.exists(path):
        try:
            os.remove(path)
        except OSError:
            pass


def get_all_histories() -> dict[str, list[dict]]:
    return dict(_in_memory_store)


def persist_all() -> None:
    for cid, msgs in _in_memory_store.items():
        _save_to_disk(cid, msgs)
