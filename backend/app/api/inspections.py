"""Inspection list and detail endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.database.session import get_db
from app.models.agent_log import AgentLog
from app.models.inspection import Inspection
from app.models.user import User
from app.schemas.inspection import AgentLogResponse, InspectionDetail, InspectionSummary
from app.services.inspection_service import defect_to_response, get_dashboard_stats

router = APIRouter(tags=["Inspections"])


@router.get("/inspections")
def list_inspections(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Inspection).options(
        joinedload(Inspection.pcb_image),
        joinedload(Inspection.defects),
        joinedload(Inspection.inspector),
    )
    if current_user.role != "admin":
        query = query.filter(Inspection.user_id == current_user.id)

    inspections = (
        query.order_by(Inspection.inspection_date.desc())
        .limit(20)
        .all()
    )

    items = []
    for insp in inspections:
        items.append(
            InspectionSummary(
                id=insp.id,
                pcb_id=insp.pcb_id,
                inspection_date=insp.inspection_date,
                status=insp.status,
                defect_count=len(insp.defects),
                critical_count=sum(1 for d in insp.defects if d.severity == "critical"),
                image_url=insp.annotated_image_url or (insp.pcb_image.image_url if insp.pcb_image else None),
                inspector_name=insp.inspector.name if insp.inspector else None,
            )
        )
    stats = get_dashboard_stats(db, None if current_user.role == "admin" else current_user.id)
    return {"stats": stats, "inspections": items}


@router.get("/inspection/{inspection_id}", response_model=InspectionDetail)
def get_inspection(
    inspection_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    insp = (
        db.query(Inspection)
        .options(joinedload(Inspection.pcb_image), joinedload(Inspection.defects), joinedload(Inspection.inspector))
        .filter(Inspection.id == inspection_id)
        .first()
    )
    if not insp:
        raise HTTPException(404, detail="Inspection not found")
    if current_user.role != "admin" and insp.user_id != current_user.id:
        raise HTTPException(403, detail="Access denied")

    logs = db.query(AgentLog).filter(AgentLog.inspection_id == inspection_id).all()
    return InspectionDetail(
        id=insp.id,
        pcb_id=insp.pcb_id,
        inspection_date=insp.inspection_date,
        status=insp.status,
        detection_time_ms=insp.detection_time_ms,
        accuracy_score=insp.accuracy_score,
        annotated_image_url=insp.annotated_image_url,
        image_url=insp.pcb_image.image_url if insp.pcb_image else "",
        defects=[defect_to_response(d) for d in insp.defects],
        agent_logs=[AgentLogResponse(agent_name=l.agent_name, action=l.action, timestamp=l.timestamp) for l in logs],
        agent_summary=insp.agent_summary,
        inspector_name=insp.inspector.name if insp.inspector else None,
    )
