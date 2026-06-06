"""AI detection endpoint triggering LangGraph multi-agent workflow."""

from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.agents.workflow import run_inspection_workflow
from app.api.deps import get_current_user
from app.config import get_settings
from app.database.session import get_db
from app.models.agent_log import AgentLog
from app.models.inspection import Inspection
from app.models.pcb_image import PCBImage
from app.models.user import User
from app.schemas.inspection import AgentLogResponse, DefectResponse, DetectionResponse
from app.services.inspection_service import defect_to_response, save_workflow_results

router = APIRouter(tags=["Detection"])
settings = get_settings()


class DetectRequest(BaseModel):
    pcb_id: int


@router.post("/detect", response_model=DetectionResponse)
def run_detection(
    body: DetectRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    pcb = db.query(PCBImage).filter(PCBImage.id == body.pcb_id).first()
    if not pcb:
        raise HTTPException(404, detail="PCB image not found")

    # Resolve filesystem path from URL
    filename = Path(pcb.image_url).name
    image_path = str(Path(settings.upload_dir) / filename)
    if not Path(image_path).exists():
        raise HTTPException(404, detail="Image file not found on server")

    inspection = Inspection(
        pcb_id=pcb.id,
        user_id=current_user.id,
        status="processing",
    )
    db.add(inspection)
    db.commit()
    db.refresh(inspection)

    try:
        result = run_inspection_workflow(image_path)
        inspection = save_workflow_results(db, inspection, result, current_user)
    except Exception as e:
        inspection.status = "failed"
        db.commit()
        raise HTTPException(500, detail=f"Detection failed: {str(e)}")

    defects = [defect_to_response(d) for d in inspection.defects]
    logs = (
        db.query(AgentLog)
        .filter(AgentLog.inspection_id == inspection.id)
        .order_by(AgentLog.timestamp)
        .all()
    )

    annotated_url = pcb.image_url
    if inspection.annotated_image_url:
        ann_path = Path(inspection.annotated_image_url)
        annotated_url = f"/static/uploads/annotated/{ann_path.name}"

    return DetectionResponse(
        inspection_id=inspection.id,
        pcb_id=pcb.id,
        status=inspection.status,
        defect_count=len(defects),
        detection_time_ms=inspection.detection_time_ms or 0,
        accuracy_score=inspection.accuracy_score or 0,
        annotated_image_url=annotated_url,
        defects=defects,
        agent_logs=[AgentLogResponse(agent_name=l.agent_name, action=l.action, timestamp=l.timestamp) for l in logs],
        report_summary=inspection.agent_summary,
    )
