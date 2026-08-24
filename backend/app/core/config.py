import os

BASE_TEMP_DIR = os.path.realpath("/tmp/liminal_pdf")
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB
SUBPROCESS_TIMEOUT = 60  # 60 seconds
DEFAULT_RATE_LIMIT = "20/minute"

# Dynamic CORS Origins
env_cors = os.getenv("CORS_ORIGINS")
if env_cors:
    ALLOWED_ORIGINS = [orig.strip() for orig in env_cors.split(",") if orig.strip()]
else:
    ALLOWED_ORIGINS = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:8000"
    ]
