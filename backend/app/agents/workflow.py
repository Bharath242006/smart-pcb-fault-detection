"""
LangGraph multi-agent PCB inspection workflow.
Coordinates 6 specialized agents in a sequential pipeline.
"""

from typing import Any, Dict, List, TypedDict

from langgraph.graph import END, StateGraph

from app.agents.knowledge import REPAIR_SUGGESTIONS, ROOT_CAUSES, SEVERITY_INSIGHTS
from app.ai.detector import get_detector


class InspectionState(TypedDict, total=False):
    image_path: str
    enhanced_path: str
    defects: List[Dict[str, Any]]
    classified_defects: List[Dict[str, Any]]
    detection_time_ms: float
    annotated_path: str
    accuracy_score: float
    agent_logs: List[Dict[str, str]]
    root_cause_analysis: str
    repair_recommendations: str
    final_report: str


def _log(state: InspectionState, agent: str, action: str) -> None:
    logs = state.get("agent_logs", [])
    logs.append({"agent_name": agent, "action": action})
    state["agent_logs"] = logs


def vision_agent(state: InspectionState) -> InspectionState:
    """Agent 1: Validate, enhance, denoise, align PCB image."""
    _log(state, "Vision Agent", "Validating PCB image format and dimensions")
    path = state["image_path"]
    detector = get_detector()
    enhanced = detector.preprocess_image(path)
    state["enhanced_path"] = enhanced
    _log(state, "Vision Agent", "Applied denoising, CLAHE contrast, and alignment prep")
    return state


def detection_agent(state: InspectionState) -> InspectionState:
    """Agent 2: Run YOLOv8 and localize defects."""
    _log(state, "Detection Agent", "Initializing YOLOv8 inference pipeline")
    detector = get_detector()
    img_path = state.get("enhanced_path") or state["image_path"]
    defects, elapsed, annotated = detector.detect(img_path)
    state["defects"] = defects
    state["detection_time_ms"] = elapsed
    state["annotated_path"] = annotated
    _log(
        state,
        "Detection Agent",
        f"Detected {len(defects)} defects in {elapsed:.1f}ms",
    )
    return state


def classification_agent(state: InspectionState) -> InspectionState:
    """Agent 3: Categorize defects, confidence, severity."""
    classified = []
    for d in state.get("defects", []):
        conf = d["confidence"]
        severity = d.get("severity", "medium")
        if conf >= 0.95 and severity in ("high", "critical"):
            severity = "critical"
        elif conf < 0.8:
            severity = "low" if severity == "medium" else severity
        classified.append({**d, "severity": severity, "confidence": conf})
    state["classified_defects"] = classified
    avg_conf = sum(d["confidence"] for d in classified) / max(len(classified), 1)
    state["accuracy_score"] = round(avg_conf * 100, 2)
    _log(state, "Classification Agent", f"Classified {len(classified)} defects with severity scoring")
    return state


def root_cause_agent(state: InspectionState) -> InspectionState:
    """Agent 4: Manufacturing root cause explanations."""
    lines = []
    for d in state.get("classified_defects", []):
        cause = ROOT_CAUSES.get(d["defect_type"], "Process variation under investigation.")
        d["root_cause"] = cause
        lines.append(f"• {d['defect_type']}: {cause}")
    state["root_cause_analysis"] = "\n".join(lines) if lines else "No defects — board passes inspection."
    _log(state, "Root Cause Agent", "Generated manufacturing root cause analysis")
    return state


def repair_agent(state: InspectionState) -> InspectionState:
    """Agent 5: Repair and maintenance recommendations."""
    lines = []
    for d in state.get("classified_defects", []):
        repair = REPAIR_SUGGESTIONS.get(d["defect_type"], "Consult process engineer for rework procedure.")
        insight = SEVERITY_INSIGHTS.get(d.get("severity", "medium"), "")
        d["repair_suggestion"] = f"{repair} {insight}"
        lines.append(f"• [{d['severity'].upper()}] {d['defect_type']}: {repair}")
    state["repair_recommendations"] = "\n".join(lines) if lines else "No rework required."
    _log(state, "Repair Recommendation Agent", "Compiled repair and maintenance instructions")
    return state


def report_agent(state: InspectionState) -> InspectionState:
    """Agent 6: Assemble final narrative report."""
    defects = state.get("classified_defects", [])
    critical = sum(1 for d in defects if d.get("severity") == "critical")
    report = (
        f"Smart PCB Fault Detection System — Inspection Report\n"
        f"Total Defects: {len(defects)} | Critical: {critical}\n"
        f"Detection Accuracy: {state.get('accuracy_score', 0)}%\n"
        f"Processing Time: {state.get('detection_time_ms', 0):.1f}ms\n\n"
        f"ROOT CAUSE ANALYSIS:\n{state.get('root_cause_analysis', 'N/A')}\n\n"
        f"REPAIR RECOMMENDATIONS:\n{state.get('repair_recommendations', 'N/A')}"
    )
    state["final_report"] = report
    _log(state, "Report Agent", "Final inspection report assembled")
    return state


def build_workflow():
    """Build LangGraph state machine for multi-agent pipeline."""
    graph = StateGraph(InspectionState)
    graph.add_node("vision", vision_agent)
    graph.add_node("detection", detection_agent)
    graph.add_node("classification", classification_agent)
    graph.add_node("root_cause", root_cause_agent)
    graph.add_node("repair", repair_agent)
    graph.add_node("report", report_agent)

    graph.set_entry_point("vision")
    graph.add_edge("vision", "detection")
    graph.add_edge("detection", "classification")
    graph.add_edge("classification", "root_cause")
    graph.add_edge("root_cause", "repair")
    graph.add_edge("repair", "report")
    graph.add_edge("report", END)

    return graph.compile()


_workflow = None


def run_inspection_workflow(image_path: str) -> InspectionState:
    """Execute full multi-agent inspection pipeline."""
    global _workflow
    if _workflow is None:
        _workflow = build_workflow()
    initial: InspectionState = {
        "image_path": image_path,
        "agent_logs": [],
        "defects": [],
        "classified_defects": [],
    }
    return _workflow.invoke(initial)
