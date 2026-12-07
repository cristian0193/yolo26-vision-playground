import numpy as np
import cv2
import base64
import time
from pathlib import Path
from typing import Tuple, List, Dict
from ultralytics import YOLO


class YOLOHandler:
    def __init__(self, model_size: str = "m"):
        """Initialize YOLOv26 model.

        Args:
            model_size: "n" (nano), "s" (small), "m" (medium), "l" (large)
        """
        self.model_size = model_size
        self.det_model = YOLO(f"yolo26{model_size}.pt")
        self.seg_model = YOLO(f"yolo26{model_size}-seg.pt")
        self.class_names = self.det_model.names
        self.color_palette = self._generate_colors(len(self.class_names))

    def _generate_colors(self, num_colors: int) -> List[Tuple[int, int, int]]:
        """Generate distinct colors for each class."""
        colors = []
        for i in range(num_colors):
            hue = int((i * 360) / num_colors)
            rgb = self._hsv_to_rgb(hue, 0.7, 0.9)
            colors.append(rgb)
        return colors

    @staticmethod
    def _hsv_to_rgb(h: float, s: float, v: float) -> Tuple[int, int, int]:
        """Convert HSV to RGB."""
        c = v * s
        x = c * (1 - abs((h / 60) % 2 - 1))
        m = v - c

        if h < 60:
            r, g, b = c, x, 0
        elif h < 120:
            r, g, b = x, c, 0
        elif h < 180:
            r, g, b = 0, c, x
        elif h < 240:
            r, g, b = 0, x, c
        elif h < 300:
            r, g, b = x, 0, c
        else:
            r, g, b = c, 0, x

        return (int((r + m) * 255), int((g + m) * 255), int((b + m) * 255))

    def detect(self, image: np.ndarray, conf: float = 0.5) -> Dict:
        """Run object detection on image."""
        start_time = time.time()

        results = self.det_model(image, conf=conf, verbose=False)
        result = results[0]

        processing_time = (time.time() - start_time) * 1000  # ms

        objects = []
        total_confidence = 0

        if result.boxes is not None:
            for box in result.boxes:
                class_id = int(box.cls[0])
                confidence = float(box.conf[0])
                coords = box.xyxy[0].tolist()  # [x1, y1, x2, y2]

                objects.append({
                    "class_name": self.class_names.get(class_id, f"Class {class_id}"),
                    "confidence": confidence,
                    "bbox": {
                        "x1": coords[0],
                        "y1": coords[1],
                        "x2": coords[2],
                        "y2": coords[3]
                    }
                })
                total_confidence += confidence

        avg_confidence = total_confidence / len(objects) if objects else 0

        return {
            "objects": objects,
            "metrics": {
                "total_objects": len(objects),
                "avg_confidence": round(avg_confidence, 3),
                "processing_time_ms": round(processing_time, 2)
            },
            "result_obj": result
        }

    def segment(self, image: np.ndarray, conf: float = 0.5) -> Dict:
        """Run instance segmentation on image."""
        start_time = time.time()

        results = self.seg_model(image, conf=conf, verbose=False)
        result = results[0]

        processing_time = (time.time() - start_time) * 1000  # ms

        objects = []
        total_confidence = 0
        total_seg_area = 0

        if result.boxes is not None:
            for i, box in enumerate(result.boxes):
                class_id = int(box.cls[0])
                confidence = float(box.conf[0])
                coords = box.xyxy[0].tolist()  # [x1, y1, x2, y2]

                mask_coords = []
                if result.masks is not None and i < len(result.masks):
                    poly = result.masks.xy[i]
                    if len(poly) >= 3:
                        mask_coords = poly.tolist()
                        total_seg_area += cv2.contourArea(poly.astype(np.float32))

                objects.append({
                    "class_name": self.class_names.get(class_id, f"Class {class_id}"),
                    "confidence": confidence,
                    "bbox": {
                        "x1": coords[0],
                        "y1": coords[1],
                        "x2": coords[2],
                        "y2": coords[3]
                    },
                    "mask_coords": mask_coords
                })
                total_confidence += confidence

        avg_confidence = total_confidence / len(objects) if objects else 0

        return {
            "objects": objects,
            "metrics": {
                "total_objects": len(objects),
                "avg_confidence": round(avg_confidence, 3),
                "processing_time_ms": round(processing_time, 2),
                "segmentation_area_px": round(total_seg_area, 2) if total_seg_area > 0 else None
            },
            "result_obj": result
        }

    def visualize_detection(self, image: np.ndarray, objects: List[Dict]) -> np.ndarray:
        """Draw bounding boxes on image."""
        output = image.copy()

        for obj in objects:
            bbox = obj["bbox"]
            class_name = obj["class_name"]
            confidence = obj["confidence"]

            class_id = list(self.class_names.values()).index(class_name) if class_name in self.class_names.values() else 0
            color = self.color_palette[class_id % len(self.color_palette)]

            x1, y1 = int(bbox["x1"]), int(bbox["y1"])
            x2, y2 = int(bbox["x2"]), int(bbox["y2"])

            cv2.rectangle(output, (x1, y1), (x2, y2), color, 2)

            label = f"{class_name} {confidence:.2f}"
            font = cv2.FONT_HERSHEY_SIMPLEX
            font_scale = 0.5
            thickness = 1

            text_size = cv2.getTextSize(label, font, font_scale, thickness)[0]
            cv2.rectangle(output, (x1, y1 - 20), (x1 + text_size[0], y1), color, -1)
            cv2.putText(output, label, (x1, y1 - 5), font, font_scale, (255, 255, 255), thickness)

        return output

    def visualize_segmentation(self, image: np.ndarray, objects: List[Dict]) -> np.ndarray:
        """Draw segmentation masks and bounding boxes on image."""
        output = image.copy()

        for obj in objects:
            bbox = obj["bbox"]
            class_name = obj["class_name"]
            confidence = obj["confidence"]
            mask_coords = obj.get("mask_coords", [])

            class_id = list(self.class_names.values()).index(class_name) if class_name in self.class_names.values() else 0
            color = self.color_palette[class_id % len(self.color_palette)]

            # Draw mask
            if mask_coords:
                pts = np.array(mask_coords, dtype=np.int32)
                overlay = output.copy()
                cv2.fillPoly(overlay, [pts], color)
                output = cv2.addWeighted(overlay, 0.4, output, 0.6, 0)
                cv2.polylines(output, [pts], True, color, 2)

            # Draw bbox
            x1, y1 = int(bbox["x1"]), int(bbox["y1"])
            x2, y2 = int(bbox["x2"]), int(bbox["y2"])
            cv2.rectangle(output, (x1, y1), (x2, y2), color, 2)

            # Draw label
            label = f"{class_name} {confidence:.2f}"
            font = cv2.FONT_HERSHEY_SIMPLEX
            font_scale = 0.5
            thickness = 1

            text_size = cv2.getTextSize(label, font, font_scale, thickness)[0]
            cv2.rectangle(output, (x1, y1 - 20), (x1 + text_size[0], y1), color, -1)
            cv2.putText(output, label, (x1, y1 - 5), font, font_scale, (255, 255, 255), thickness)

        return output

    @staticmethod
    def image_to_base64(image: np.ndarray) -> str:
        """Convert OpenCV image to base64 string."""
        _, buffer = cv2.imencode(".jpg", image)
        return base64.b64encode(buffer).decode("utf-8")

    @staticmethod
    def base64_to_image(image_base64: str) -> np.ndarray:
        """Convert base64 string to OpenCV image."""
        buffer = base64.b64decode(image_base64)
        nparr = np.frombuffer(buffer, np.uint8)
        return cv2.imdecode(nparr, cv2.IMREAD_COLOR)
