"""Inspection history with search, filter, pagination."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user, require_admin
from app.database.session import get_db
from app.models.inspection import Inspection
from app.models.report import Report
from app.models.user import User
from app.schemas.inspection import HistoryItem

router = APIRouter(tags=["History"])


@router.get("/history")
def get_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    search: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Inspection).options(
        joinedload(Inspection.pcb_image),
        joinedload(Inspection.defects),
        joinedload(Inspection.inspector),
        joinedload(Inspection.reports),
    )
    if current_user.role != "admin":
        query = query.filter(Inspection.user_id == current_user.id)
    if status:
        query = query.filter(Inspection.status == status)

    all_items = query.order_by(Inspection.inspection_date.desc()).all()

    if search:
        search_lower = search.lower()
        filtered = []
        for insp in all_items:
            if str(insp.id) == search or (insp.inspector and search_lower in insp.inspector.name.lower()):
                filtered.append(insp)
            elif insp.pcb_image and search_lower in insp.pcb_image.image_url.lower():
                filtered.append(insp)
        all_items = filtered

    total = len(all_items)
    start = (page - 1) * page_size
    page_items = all_items[start : start + page_size]

    items = []
    for insp in page_items:
        report = db.query(Report).filter(Report.inspection_id == insp.id).order_by(Report.created_at.desc()).first()
        items.append(
            HistoryItem(
                id=insp.id,
                inspection_date=insp.inspection_date,
                status=insp.status,
                defect_count=len(insp.defects),
                critical_count=sum(1 for d in insp.defects if d.severity == "critical"),
                image_url=insp.annotated_image_url or (insp.pcb_image.image_url if insp.pcb_image else ""),
                inspector_name=insp.inspector.name if insp.inspector else None,
                has_report=report is not None,
                report_url=report.report_url if report else None,
            )
        )

    return {"total": total, "page": page, "page_size": page_size, "items": items}


@router.delete("/history/{inspection_id}")
def delete_inspection(
    inspection_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    insp = db.query(Inspection).filter(Inspection.id == inspection_id).first()
    if not insp:
        raise HTTPException(404, detail="Inspection not found")
    if current_user.role != "admin" and insp.user_id != current_user.id:
        raise HTTPException(403, detail="Access denied")
    db.delete(insp)
    db.commit()
    return {"message": "Inspection deleted successfully"}
