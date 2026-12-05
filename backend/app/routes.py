"""Thin HTTP layer. No logic here: validate, call the engine, store."""
from fastapi import APIRouter

from app import engine, store
from app.models import History, Outcome, Plan, PlanRequest

router = APIRouter()


@router.get("/health")
def health() -> dict:
    return {"ok": True}


@router.post("/plan", response_model=Plan)
def plan(req: PlanRequest) -> Plan:
    return engine.decide(req, store.scores_for(req.user_id))


@router.post("/outcome", status_code=204)
def outcome(o: Outcome) -> None:
    store.save_outcome(o)
    engine.learn(o)


@router.get("/history/{user_id}", response_model=History)
def history(user_id: str) -> History:
    return History(user_id=user_id, scores=store.scores_for(user_id))
