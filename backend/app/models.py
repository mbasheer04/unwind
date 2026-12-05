"""The API contract. The frontend's types mirror these (see /openapi.json).

Change a shape here -> tell the frontend. Everything else in the backend is free to change.
"""
from datetime import datetime
from enum import Enum
from typing import List, Optional

from pydantic import BaseModel, Field


# ---------- Signals in ----------

class WearableSample(BaseModel):
    ts: datetime
    hr: float = Field(..., description="Heart rate, bpm")
    hrv: float = Field(..., description="HRV (RMSSD), ms")


class Sleep(BaseModel):
    hours: float
    quality: float = Field(..., ge=0, le=1, description="0 = awful, 1 = great")


class Baseline(BaseModel):
    """The person's normal, so the engine can judge 'high' relative to them."""
    resting_hr: float
    hrv: float


class Snapshot(BaseModel):
    """Context card + snapshot: who you are, right now."""
    samples: List[WearableSample] = Field(..., description="Recent window, oldest first")
    baseline: Baseline
    sleep: Optional[Sleep] = None
    local_time: datetime


class Voice(BaseModel):
    transcript: str
    tone_tags: List[str] = Field(default_factory=list, description="e.g. ['tense', 'flat']")


# ---------- Triggers ----------

class TriggerType(str, Enum):
    proactive = "proactive"
    reactive = "reactive"


class TriggerReason(str, Enum):
    hr_spike = "hr_spike"
    late_night = "late_night"
    user_tap = "user_tap"


class Trigger(BaseModel):
    type: TriggerType
    reason: TriggerReason


# ---------- Engine in/out ----------

class PlanRequest(BaseModel):
    user_id: str
    snapshot: Snapshot
    trigger: Trigger
    voice: Optional[Voice] = None


class Path(str, Enum):
    talk = "talk"        # Talk it out
    let_out = "let_out"  # Let it out


class Activity(str, Enum):
    unsent_letter = "unsent_letter"
    reframe = "reframe"
    message_friend = "message_friend"
    scream = "scream"
    sing = "sing"
    breathe = "breathe"


class Cue(str, Enum):
    walk = "walk"
    water = "water"
    call = "call"
    sleep = "sleep"


class Plan(BaseModel):
    id: str
    path: Path
    activity: Activity
    message: str = Field(..., description="What the app says to the person")
    cue: Cue


# ---------- Check and learn ----------

class Checkpoint(BaseModel):
    hr: float
    mood: Optional[int] = Field(None, ge=1, le=5)


class Outcome(BaseModel):
    user_id: str
    plan_id: str
    activity: Activity
    before: Checkpoint
    after: Checkpoint
    helped: Optional[bool] = None


class ActivityScore(BaseModel):
    activity: Activity
    tries: int
    avg_hr_drop: float


class History(BaseModel):
    user_id: str
    scores: List[ActivityScore]


# ---------- Setup: "What I heard" ----------

class ContextRequest(BaseModel):
    transcript: str = Field(..., description="What the person said on the first-recording screen")
    help_options: List[str] = Field(default_factory=list, description="Chips the app offers for 'what helps'")


class AffirmRequest(BaseModel):
    transcript: str = Field("", description="The most recent thing they said (vent, letter or first recording)")
    context: List[str] = Field(default_factory=list, description="Their What I heard chips")


class Affirmations(BaseModel):
    affirmations: List[str]


class ContextCard(BaseModel):
    """Chips for the What I heard screen, pulled from the transcript."""
    context: List[str] = Field(default_factory=list, description="Short phrases: what's going on (max 4)")
    friends: List[str] = Field(default_factory=list, description="First names of supportive people mentioned")
    helps: List[str] = Field(default_factory=list, description="Subset of help_options they mentioned")
