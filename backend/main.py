"""Main FastAPI application entry point for PayTerms."""
import sys
import os

# Dynamically resolve import search paths for local development and cloud hosting (Render/Railway/Vercel)
current_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(current_dir)
grandparent_dir = os.path.dirname(parent_dir)

for path in [current_dir, parent_dir, grandparent_dir]:
    if path and path not in sys.path:
        sys.path.insert(0, path)

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

try:
    from backend.core.config import settings
    from backend.core.constants import API_V1_STR, PROJECT_NAME
    from backend.api.routes import router as api_router
except ImportError:
    try:
        from core.config import settings
        from core.constants import API_V1_STR, PROJECT_NAME
        from api.routes import router as api_router
    except ImportError:
        from PayTerms.backend.core.config import settings
        from PayTerms.backend.core.constants import API_V1_STR, PROJECT_NAME
        from PayTerms.backend.api.routes import router as api_router

app = FastAPI(
    title=PROJECT_NAME,
    description="AI-Powered Delayed Payment Recovery and AR Prioritization for SME Sellers",
    version="1.0.0",
    docs_url=f"{API_V1_STR}/docs",
    openapi_url=f"{API_V1_STR}/openapi.json"
)

# CORS Middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.corsOrigins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Consistent JSON error shape for unhandled exceptions."""
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "code": "INTERNAL_SERVER_ERROR",
                "message": "An unexpected error occurred processing your request.",
                "details": {"path": str(request.url)}
            }
        }
    )


# Include API routes
app.include_router(api_router, prefix=API_V1_STR)


@app.get("/")
def root():
    """Root redirect / welcome message."""
    return {
        "project": PROJECT_NAME,
        "status": "ONLINE",
        "documentation": f"{API_V1_STR}/docs"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
