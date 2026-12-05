from dotenv import load_dotenv

load_dotenv()  # backend/.env -> GEMINI_API_KEY etc. Must run before app imports read env.

from fastapi import FastAPI  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware

from app.routes import router

app = FastAPI(title="Unwind API")

# Wide open for the hackathon (Expo web + phones on the LAN).
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
