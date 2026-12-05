"""Feel-better engine. Owned by the engine person.

The routes only ever call these functions. Keep the signatures stable
and change anything behind them.
"""
from typing import List

from app.models import (
    ActivityScore, AffirmRequest, Affirmations, ContextCard, ContextRequest, Outcome, Plan, PlanRequest,
)
from app.engine import affirm, context, llm, rules
from app.engine.affirm import AffirmError  # noqa: F401  (re-exported for routes)
from app.engine.context import ContextError  # noqa: F401  (re-exported for routes)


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


def heard(req: ContextRequest) -> ContextCard:
    """Setup: turn the first recording's transcript into "What I heard" chips.

    Raises ContextError if the LLM is unavailable; the app then lets the person add chips themselves.
    """
    return context.extract(req)


def affirmations(req: AffirmRequest) -> Affirmations:
    """Words for right now, written from what they said. Raises AffirmError if the LLM is unavailable."""
    return affirm.write(req)


def learn(outcome: Outcome) -> None:
    """Hook for anything smarter than the running averages in store.py."""
    return None
