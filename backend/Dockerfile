FROM python:3.11-slim-bookworm

# Install minimal lightweight LibreOffice and Ghostscript without GUI bloat
RUN apt-get update && apt-get install -y --no-install-recommends \
    libreoffice-writer-nogui \
    ghostscript \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Create non-root user and ensure safe temp directories
RUN useradd -m -u 1001 appuser && \
    mkdir -p /tmp/liminal_pdf && \
    chown -R appuser:appuser /app /tmp/liminal_pdf

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app
COPY main.py .

# Health Check instruction for container orchestrators
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:8000/ || exit 1

# Run as non-root user
USER appuser

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
