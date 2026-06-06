"""Inspection session linking PCB image to analysis results."""

from datetime import datetime

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database.session import Base


class Inspection(Base):
    __tablename__ = "inspections"

    id = Column(Integer, primary_key=True, index=True)
    pcb_id = Column(Integer, ForeignKey("pcb_images.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    inspection_date = Column(DateTime, default=datetime.utcnow)
    status = Column(String(30), default="pending")  # pending | processing | completed | failed
    detection_time_ms = Column(Float, nullable=True)
    accuracy_score = Column(Float, nullable=True)
    annotated_image_url = Column(String(512), nullable=True)
    agent_summary = Column(Text, nullable=True)

    pcb_image = relationship("PCBImage", back_populates="inspections")
    inspector = relationship("User", back_populates="inspections")
    defects = relationship("Defect", back_populates="inspection", cascade="all, delete-orphan")
    reports = relationship("Report", back_populates="inspection", cascade="all, delete-orphan")
