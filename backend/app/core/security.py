import os
import re
from fastapi import Request
from slowapi import Limiter
from slowapi.util import get_remote_address
from app.core.config import BASE_TEMP_DIR

limiter = Limiter(key_func=get_remote_address)

def sanitize_filename(filename: str) -> str:
    """Sanitize filename to prevent Path Traversal, CRLF injection, and special characters."""
    if not filename:
        return "document"
    base = os.path.basename(filename)
    clean = re.sub(r'[^\w\s\.-]', '_', base).strip()
    clean = clean.lstrip('.')
    return clean or "document"

def is_safe_path(target_path: str, base_dir: str = BASE_TEMP_DIR) -> bool:
    """Verify that target_path is strictly contained within base_dir."""
    real_target = os.path.realpath(target_path)
    real_base = os.path.realpath(base_dir)
    return real_target.startswith(real_base)

async def security_headers_middleware(request: Request, call_next):
    """Inject standard protective HTTP headers."""
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response
