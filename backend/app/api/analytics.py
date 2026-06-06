"""Analytics aggregation endpoint."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.inspection import AnalyticsResponse
from app.services.inspection_service import get_analytics

router = APIRouter(tags=["Analytics"])


@router.get("/analytics", response_model=AnalyticsResponse)
def analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    data = get_analytics(db)
    return AnalyticsResponse(**data)
