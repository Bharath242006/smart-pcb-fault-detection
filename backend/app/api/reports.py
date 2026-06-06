"""PDF report generation endpoint."""

from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.config import get_settings
from app.database.session import get_db
from app.models.inspection import Inspection
from app.models.report import Report
from app.models.user import User
from app.schemas.inspection import ReportResponse
from app.services.inspection_service import defect_to_response
from app.services.pdf_service import generate_inspection_pdf

router = APIRouter(tags=["Reports"])
settings = get_settings()


class GenerateReportRequest(BaseModel):
    inspection_id: int


@router.post("/generate-report", response_model=ReportResponse)
def generate_report(
    body: GenerateReportRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    insp = (
        db.query(Inspection)
        .options(joinedload(Inspection.pcb_image), joinedload(Inspection.defects), joinedload(Inspection.inspector))
        .filter(Inspection.id == body.inspection_id)
        .first()
    )
    if not insp:
        raise HTTPException(404, detail="Inspection not found")
    if current_user.role != "admin" and insp.user_id != current_user.id:
        raise HTTPException(403, detail="Access denied")

    pcb_path = None
    if insp.pcb_image:
        pcb_path = str(Path(settings.upload_dir) / Path(insp.pcb_image.image_url).name)

    defects_data = [
        {
            "defect_type": d.defect_type,
            "confidence": d.confidence,
            "severity": d.severity,
            "root_cause": d.root_cause,
            "repair_suggestion": d.repair_suggestion,
        }
        for d in insp.defects
    ]

    pdf_path = generate_inspection_pdf(
        inspection_id=insp.id,
        inspector_name=insp.inspector.name if insp.inspector else current_user.name,
        inspection_date=insp.inspection_date,
        image_path=pcb_path,
        annotated_path=insp.annotated_image_url,
        defects=defects_data,
        agent_summary=insp.agent_summary or "",
        accuracy_score=insp.accuracy_score or 0,
    )

    report_url = f"/static/reports/{Path(pdf_path).name}"
    report = Report(inspection_id=insp.id, report_url=report_url)
    db.add(report)
    db.commit()
    db.refresh(report)

    return ReportResponse(
        report_id=report.id,
        inspection_id=insp.id,
        report_url=report_url,
        created_at=report.created_at,
    )
