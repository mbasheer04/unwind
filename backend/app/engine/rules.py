"""Stub rules so the frontend has something real to call. Replace freely."""
import uuid
from typing import List

from app.models import (
    Activity, ActivityScore, Cue, Path, Plan, PlanRequest, TriggerReason,
)

MESSAGES = {
    Activity.breathe: "Your heart's racing a bit. Let's slow it down together: in for 4, out for 6.",
    Activity.scream: "That's a lot of energy. Let it out, scream into the phone, nobody's judging.",
    Activity.unsent_letter: "Say what you actually want to say. It never gets sent.",
    Activity.reframe: "Tell me what happened, and we'll look at it from another angle.",
    Activity.sing: "Pick a song you know by heart and belt it out.",
    Activity.message_friend: "Who's someone you'd like to hear from right now?",
}

LET_OUT = {Activity.scream, Activity.sing, Activity.breathe}


def decide(req: PlanRequest, scores: List[ActivityScore]) -> Plan:
    reason = req.trigger.reason
    hour = req.snapshot.local_time.hour
    late = hour >= 23 or hour < 5

    if reason == TriggerReason.late_night or late:
        activity, cue = Activity.breathe, Cue.sleep
    elif reason == TriggerReason.hr_spike:
        activity, cue = Activity.breathe, Cue.walk
    elif req.voice and req.voice.transcript.strip():
        activity, cue = Activity.reframe, Cue.water
    else:
        activity, cue = Activity.unsent_letter, Cue.call

    # Prefer what has worked for this person before, once there is evidence.
    proven = [s for s in scores if s.tries >= 2 and s.avg_hr_drop > 0]
    if proven and reason != TriggerReason.late_night:
        activity = max(proven, key=lambda s: s.avg_hr_drop).activity

    return Plan(
        id=str(uuid.uuid4()),
        path=Path.let_out if activity in LET_OUT else Path.talk,
        activity=activity,
        message=MESSAGES[activity],
        cue=cue,
    )
