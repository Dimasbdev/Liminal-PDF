import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler

from app.core.config import ALLOWED_ORIGINS, HEALTHCHECK_RATE_LIMIT
from app.core.security import limiter, security_headers_middleware
from app.utils.storage import cleanup_stale_temp_dirs
from app.routers import convert

# Configure Root Logger
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("liminal_pdf")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Clean up any orphaned temporary directories from previous runs
    logger.info("Inisialisasi Liminal PDF Backend...")
    cleanup_stale_temp_dirs(max_age_seconds=3600)
    yield
    # Shutdown: Clean up any remaining temporary files
    logger.info("Mematikan Liminal PDF Backend...")
    cleanup_stale_temp_dirs(max_age_seconds=0)

# Initialize FastAPI App
app = FastAPI(
    title="Liminal PDF API",
    docs_url=None, # Disabled in production for security
    redoc_url=None,
    lifespan=lifespan
)

# Attach Rate Limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Middlewares
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "Accept", "Origin", "X-Requested-With"],
)
app.middleware("http")(security_headers_middleware)

# Register Routers
app.include_router(convert.router)

# Root Health Check
@app.get("/")
@limiter.limit(HEALTHCHECK_RATE_LIMIT)
def root(request: Request):
    return {"status": "ok", "service": "Liminal PDF Service"}
