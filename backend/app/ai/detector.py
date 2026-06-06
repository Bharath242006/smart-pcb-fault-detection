"""
YOLOv8-based PCB defect detector with mock fallback.
Supports 10 defect classes for industry-grade PCB inspection.
"""

import random
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import cv2
import numpy as np
from PIL import Image

from app.config import get_settings

settings = get_settings()

# Standard PCB defect taxonomy
DEFECT_CLASSES = [
    "Broken Track",
    "Missing Component",
    "Short Circuit",
    "Open Circuit",
    "Solder Bridge",
    "Excess Solder",
    "Missing Pad",
    "Damaged Trace",
    "Burnt Area",
    "Component Misalignment",
]

SEVERITY_MAP = {
    "Broken Track": "high",
    "Missing Component": "critical",
    "Short Circuit": "critical",
    "Open Circuit": "critical",
    "Solder Bridge": "high",
    "Excess Solder": "medium",
    "Missing Pad": "high",
    "Damaged Trace": "high",
    "Burnt Area": "critical",
    "Component Misalignment": "medium",
}


class PCBDefectDetector:
    """Runs YOLOv8 inference or generates realistic mock detections."""

    def __init__(self):
        self.model = None
        self.use_mock = settings.use_mock_detection
        self._load_model()

    def _load_model(self):
        model_path = Path(settings.yolo_model_path)
        if self.use_mock or not model_path.exists():
            self.use_mock = True
            return
        try:
            from ultralytics import YOLO

            self.model = YOLO(str(model_path))
            self.use_mock = False
        except Exception:
            self.use_mock = True

    def detect(self, image_path: str) -> Tuple[List[Dict[str, Any]], float, str]:
        """
        Run detection on image path.
        Returns: (defects_list, detection_time_ms, annotated_image_path)
        """
        start = time.perf_counter()
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError(f"Cannot read image: {image_path}")

        h, w = img.shape[:2]

        if self.use_mock:
            defects = self._mock_detect(w, h)
            annotated = self._draw_boxes(img.copy(), defects)
        else:
            defects, annotated = self._yolo_detect(img, image_path)

        out_dir = Path(settings.upload_dir) / "annotated"
        out_dir.mkdir(parents=True, exist_ok=True)
        annotated_path = str(out_dir / f"annotated_{Path(image_path).stem}.jpg")
        cv2.imwrite(annotated_path, annotated)

        elapsed_ms = (time.perf_counter() - start) * 1000
        return defects, elapsed_ms, annotated_path

    def _yolo_detect(self, img: np.ndarray, image_path: str) -> Tuple[List[Dict], np.ndarray]:
        results = self.model(image_path)[0]
        defects = []
        annotated = img.copy()

        for box in results.boxes:
            cls_id = int(box.cls[0])
            conf = float(box.conf[0])
            x1, y1, x2, y2 = map(float, box.xyxy[0])
            label = (
                results.names[cls_id]
                if cls_id < len(results.names)
                else DEFECT_CLASSES[cls_id % len(DEFECT_CLASSES)]
            )
            defects.append(
                {
                    "defect_type": label,
                    "confidence": round(conf, 4),
                    "severity": SEVERITY_MAP.get(label, "medium"),
                    "x1": x1,
                    "y1": y1,
                    "x2": x2,
                    "y2": y2,
                }
            )

        return defects, self._draw_boxes(annotated, defects)

    def _mock_detect(self, width: int, height: int) -> List[Dict[str, Any]]:
        """Generate realistic mock defects for demo without trained weights."""
        random.seed(hash(str(width * height)) % (2**32))
        count = random.randint(1, 5)
        defects = []
        for _ in range(count):
            defect_type = random.choice(DEFECT_CLASSES)
            box_w = random.randint(int(width * 0.05), int(width * 0.2))
            box_h = random.randint(int(height * 0.05), int(height * 0.2))
            x1 = random.randint(0, max(1, width - box_w))
            y1 = random.randint(0, max(1, height - box_h))
            defects.append(
                {
                    "defect_type": defect_type,
                    "confidence": round(random.uniform(0.72, 0.98), 4),
                    "severity": SEVERITY_MAP.get(defect_type, "medium"),
                    "x1": float(x1),
                    "y1": float(y1),
                    "x2": float(x1 + box_w),
                    "y2": float(y1 + box_h),
                }
            )
        return defects

    def _draw_boxes(self, img: np.ndarray, defects: List[Dict]) -> np.ndarray:
        colors = {
            "critical": (0, 0, 255),
            "high": (0, 128, 255),
            "medium": (0, 255, 255),
            "low": (0, 255, 0),
        }
        for d in defects:
            color = colors.get(d["severity"], (255, 255, 0))
            x1, y1, x2, y2 = int(d["x1"]), int(d["y1"]), int(d["x2"]), int(d["y2"])
            cv2.rectangle(img, (x1, y1), (x2, y2), color, 2)
            label = f"{d['defect_type']} {d['confidence']:.0%}"
            cv2.putText(img, label, (x1, max(y1 - 8, 10)), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 1)
        return img

    @staticmethod
    def preprocess_image(image_path: str) -> str:
        """Basic OpenCV enhancement: denoise + contrast."""
        img = cv2.imread(image_path)
        if img is None:
            return image_path
        denoised = cv2.fastNlMeansDenoisingColored(img, None, 10, 10, 7, 21)
        lab = cv2.cvtColor(denoised, cv2.COLOR_BGR2LAB)
        l, a, b = cv2.split(lab)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        l = clahe.apply(l)
        enhanced = cv2.cvtColor(cv2.merge([l, a, b]), cv2.COLOR_LAB2BGR)
        out = str(Path(image_path).with_stem(Path(image_path).stem + "_enhanced"))
        cv2.imwrite(out, enhanced)
        return out


_detector: Optional[PCBDefectDetector] = None


def get_detector() -> PCBDefectDetector:
    global _detector
    if _detector is None:
        _detector = PCBDefectDetector()
    return _detector
