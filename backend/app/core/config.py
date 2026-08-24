import os

BASE_TEMP_DIR = os.path.realpath("/tmp/liminal_pdf")
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB
SUBPROCESS_TIMEOUT = 60  # 60 seconds
DEFAULT_RATE_LIMIT = "20/minute"
HEALTHCHECK_RATE_LIMIT = "60/minute"

# Dynamic CORS Origins with Wildcard Rejection
env_cors = os.getenv("CORS_ORIGINS")
if env_cors:
    # Filter out wildcard '*' to prevent CORS security bypass
    parsed_origins = [
        orig.strip() for orig in env_cors.split(",")
        if orig.strip() and orig.strip() != "*"
    ]
    ALLOWED_ORIGINS = parsed_origins if parsed_origins else [
        "https://witty-cliff-0c6c41900.7.azurestaticapps.net",
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:8000"
    ]
else:
    ALLOWED_ORIGINS = [
        "https://witty-cliff-0c6c41900.7.azurestaticapps.net",
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:8000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:8000"
    ]
