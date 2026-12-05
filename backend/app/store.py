"""History storage: a JSON file. Good enough for a hackathon demo."""
import json
import threading
from pathlib import Path
from typing import Dict, List

from app.models import Activity, ActivityScore, Outcome

DATA_FILE = Path(__file__).resolve().parent.parent / "data" / "outcomes.json"
_lock = threading.Lock()


def _load() -> List[dict]:
    if not DATA_FILE.exists():
        return []
    return json.loads(DATA_FILE.read_text(encoding="utf-8"))


def save_outcome(outcome: Outcome) -> None:
    with _lock:
        rows = _load()
        rows.append(json.loads(outcome.model_dump_json()))
        DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
        DATA_FILE.write_text(json.dumps(rows, indent=2), encoding="utf-8")


def scores_for(user_id: str) -> List[ActivityScore]:
    with _lock:
        rows = [r for r in _load() if r["user_id"] == user_id]
    drops: Dict[str, List[float]] = {}
    for r in rows:
        drops.setdefault(r["activity"], []).append(r["before"]["hr"] - r["after"]["hr"])
    return [
        ActivityScore(activity=Activity(a), tries=len(d), avg_hr_drop=round(sum(d) / len(d), 1))
        for a, d in drops.items()
    ]
