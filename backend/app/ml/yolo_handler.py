import time
from typing import Dict, List

import cv2
import numpy as np
from ultralytics import YOLO

from app.models import Mode

WEIGHT_SUFFIX = {
    Mode.DETECTION: "",
    Mode.SEGMENTATION: "-seg",
    Mode.POSE: "-pose",
    Mode.CLASSIFICATION: "-cls",
    Mode.OBB: "-obb",
}


class YOLOHandler:
    """Loads one YOLO26 model per mode, on first use."""

    def __init__(self, model_size: str = "m"):
        self.model_size = model_size
        self._models: Dict[Mode, YOLO] = {}

    def _model(self, mode: Mode) -> YOLO:
        if mode not in self._models:
            self._models[mode] = YOLO(f"yolo26{self.model_size}{WEIGHT_SUFFIX[mode]}.pt")
        return self._models[mode]

    def run(self, image: np.ndarray, mode: Mode, conf: float) -> Dict:
        model = self._model(mode)
        names = model.names

        start = time.time()
        result = model(image, conf=conf, verbose=False)[0]
        elapsed_ms = (time.time() - start) * 1000

        objects: List[Dict] = []
        predictions: List[Dict] = []
        seg_area = 0.0

        if mode == Mode.CLASSIFICATION:
            for idx, score in zip(result.probs.top5, result.probs.top5conf):
                predictions.append({"class_name": names[int(idx)].replace("_", " "), "confidence": float(score)})

        elif mode == Mode.OBB:
            for i in range(len(result.obb)):
                corners = result.obb.xyxyxyxy[i].cpu().numpy()
                xs, ys = corners[:, 0], corners[:, 1]
                objects.append({
                    "class_name": names[int(result.obb.cls[i])],
                    "confidence": float(result.obb.conf[i]),
                    "bbox": {"x1": float(xs.min()), "y1": float(ys.min()), "x2": float(xs.max()), "y2": float(ys.max())},
                    "obb": corners.tolist(),
                })

        else:
            for i in range(len(result.boxes)):
                x1, y1, x2, y2 = result.boxes.xyxy[i].tolist()
                obj = {
                    "class_name": names[int(result.boxes.cls[i])],
                    "confidence": float(result.boxes.conf[i]),
                    "bbox": {"x1": x1, "y1": y1, "x2": x2, "y2": y2},
                }
                if mode == Mode.SEGMENTATION and result.masks is not None:
                    poly = result.masks.xy[i]
                    if len(poly) >= 3:
                        obj["mask_coords"] = poly.tolist()
                        seg_area += cv2.contourArea(poly.astype(np.float32))
                if mode == Mode.POSE and result.keypoints is not None:
                    xy = result.keypoints.xy[i].cpu().numpy()
                    kc = result.keypoints.conf[i].cpu().numpy()
                    obj["keypoints"] = [[float(x), float(y), float(c)] for (x, y), c in zip(xy, kc)]
                objects.append(obj)

        scores = [p["confidence"] for p in predictions[:1]] if predictions else [o["confidence"] for o in objects]
        return {
            "objects": objects,
            "predictions": predictions,
            "metrics": {
                "total_objects": len(objects),
                "avg_confidence": round(sum(scores) / len(scores), 3) if scores else 0.0,
                "processing_time_ms": round(elapsed_ms, 2),
                "segmentation_area_px": round(seg_area, 2) if mode == Mode.SEGMENTATION else None,
            },
        }
