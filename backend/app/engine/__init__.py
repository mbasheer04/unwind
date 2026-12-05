"""Feel-better engine. Owned by the engine person.

The routes only ever call these two functions. Keep the signatures stable
and change anything behind them.
"""
from typing import List

from app.models import ActivityScore, Outcome, Plan, PlanRequest
from app.engine import llm, rules


def decide(req: PlanRequest, scores: List[ActivityScore]) -> Plan:
    """Pick a path, an activity and a cue for this person right now.

    `scores` is what has helped this user before (from check-and-learn).
    Rules choose activity and cue; the LLM writes the message, falling back
    to the canned rules message on any failure.
    """
    plan = rules.decide(req, scores)
    msg = llm.write_message(req, plan, scores)
    if msg:
        plan = plan.model_copy(update={"message": msg})
    return plan


def learn(outcome: Outcome) -> None:
    """Hook for anything smarter than the running averages in store.py."""
    return None
