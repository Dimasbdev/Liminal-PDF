import os
import re
from fastapi import Request
from slowapi import Limiter
from slowapi.util import get_remote_address
from app.core.config import BASE_TEMP_DIR

def get_client_ip(request: Request) -> str:
    """Extract real client IP behind reverse proxies (Nginx/Caddy/Cloudflare)."""
    # 1. Check X-Forwarded-For (first IP in chain is original client)
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        client_ip = forwarded.split(",")[0].strip()
        if client_ip:
            return client_ip
    
    # 2. Check X-Real-IP
    real_ip = request.headers.get("X-Real-IP")
    if real_ip:
        return real_ip.strip()
        
    # 3. Check CF-Connecting-IP (Cloudflare)
    cf_ip = request.headers.get("CF-Connecting-IP")
    if cf_ip:
        return cf_ip.strip()
        
    # 4. Fallback to direct connection IP
    return get_remote_address(request)

limiter = Limiter(key_func=get_client_ip)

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
    """Inject comprehensive protective HTTP security headers."""
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), payment=()"
    return response
