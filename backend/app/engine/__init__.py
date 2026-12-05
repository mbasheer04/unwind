"""Feel-better engine. Owned by the engine person.

The routes only ever call these two functions. Keep the signatures stable
and change anything behind them.
"""
from typing import List

from app.models import ActivityScore, Outcome, Plan, PlanRequest
from app.engine import rules


def decide(req: PlanRequest, scores: List[ActivityScore]) -> Plan:
    """Pick a path, an activity and a cue for this person right now.

    `scores` is what has helped this user before (from check-and-learn).
    TODO(engine): rules first, then hand the context to an LLM for the message.
    """
    return rules.decide(req, scores)


def learn(outcome: Outcome) -> None:
    """Hook for anything smarter than the running averages in store.py."""
    return None
