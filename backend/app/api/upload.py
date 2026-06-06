"""PCB image upload endpoint."""

import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.config import get_settings
from app.database.session import get_db
from app.models.pcb_image import PCBImage
from app.models.user import User

router = APIRouter(tags=["Upload"])
settings = get_settings()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/bmp"}


@router.post("/upload")
async def upload_pcb(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(400, detail="Invalid file type. Use JPEG, PNG, or WebP.")

    content = await file.read()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(400, detail=f"File exceeds {settings.max_upload_size_mb}MB limit")

    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    ext = Path(file.filename or "pcb.jpg").suffix or ".jpg"
    filename = f"{uuid.uuid4().hex}{ext}"
    filepath = upload_dir / filename
    filepath.write_bytes(content)

    image_url = f"/static/uploads/{filename}"
    pcb = PCBImage(user_id=current_user.id, image_url=image_url)
    db.add(pcb)
    db.commit()
    db.refresh(pcb)

    return {
        "pcb_id": pcb.id,
        "image_url": image_url,
        "filename": filename,
        "local_path": str(filepath),
    }
