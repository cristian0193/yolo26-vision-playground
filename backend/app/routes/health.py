from fastapi import APIRouter
from app.models import HealthResponse

router = APIRouter(prefix="/health", tags=["health"])


@router.get("", response_model=HealthResponse)
async def health_check():
    """Check API health status."""
    return HealthResponse(
        status="ok",
        version="1.0.0"
    )
