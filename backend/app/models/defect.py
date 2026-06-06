"""Detected defect records with bounding box coordinates."""

from sqlalchemy import Column, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database.session import Base


class Defect(Base):
    __tablename__ = "defects"

    id = Column(Integer, primary_key=True, index=True)
    inspection_id = Column(Integer, ForeignKey("inspections.id"), nullable=False)
    defect_type = Column(String(80), nullable=False)
    confidence = Column(Float, nullable=False)
    severity = Column(String(20), nullable=False)  # low | medium | high | critical
    x1 = Column(Float, nullable=False)
    y1 = Column(Float, nullable=False)
    x2 = Column(Float, nullable=False)
    y2 = Column(Float, nullable=False)
    root_cause = Column(Text, nullable=True)
    repair_suggestion = Column(Text, nullable=True)

    inspection = relationship("Inspection", back_populates="defects")
