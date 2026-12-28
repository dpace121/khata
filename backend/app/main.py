from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import Base, engine
from .routers import auth, transactions


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Creates tables on first run. Move to Alembic migrations once the schema starts changing.
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Khata API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(transactions.router)


@app.get("/api/health", tags=["health"])
def health():
    return {"status": "ok"}
