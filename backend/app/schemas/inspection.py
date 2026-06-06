"""Inspection and analytics schemas."""

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel


class DefectResponse(BaseModel):
    id: Optional[int] = None
    defect_type: str
    confidence: float
    severity: str
    coordinates: Dict[str, float]
    root_cause: Optional[str] = None
    repair_suggestion: Optional[str] = None

    class Config:
        from_attributes = True


class AgentLogResponse(BaseModel):
    agent_name: str
    action: str
    timestamp: datetime


class DetectionResponse(BaseModel):
    inspection_id: int
    pcb_id: int
    status: str
    defect_count: int
    detection_time_ms: float
    accuracy_score: float
    annotated_image_url: str
    defects: List[DefectResponse]
    agent_logs: List[AgentLogResponse]
    report_summary: Optional[str] = None


class InspectionSummary(BaseModel):
    id: int
    pcb_id: int
    inspection_date: datetime
    status: str
    defect_count: int = 0
    critical_count: int = 0
    image_url: Optional[str] = None
    inspector_name: Optional[str] = None


class InspectionDetail(BaseModel):
    id: int
    pcb_id: int
    inspection_date: datetime
    status: str
    detection_time_ms: Optional[float] = None
    accuracy_score: Optional[float] = None
    annotated_image_url: Optional[str] = None
    image_url: str
    defects: List[DefectResponse]
    agent_logs: List[AgentLogResponse] = []
    agent_summary: Optional[str] = None
    inspector_name: Optional[str] = None


class AnalyticsResponse(BaseModel):
    total_inspections: int
    total_defects: int
    critical_defects: int
    detection_accuracy: float
    daily_trends: List[Dict[str, Any]]
    weekly_trends: List[Dict[str, Any]]
    monthly_trends: List[Dict[str, Any]]
    defect_distribution: List[Dict[str, Any]]
    severity_distribution: List[Dict[str, Any]]
    accuracy_trend: List[Dict[str, Any]]
    common_defects: List[Dict[str, Any]]


class HistoryItem(BaseModel):
    id: int
    inspection_date: datetime
    status: str
    defect_count: int
    critical_count: int
    image_url: str
    inspector_name: Optional[str] = None
    has_report: bool = False
    report_url: Optional[str] = None


class ReportResponse(BaseModel):
    report_id: int
    inspection_id: int
    report_url: str
    created_at: datetime
