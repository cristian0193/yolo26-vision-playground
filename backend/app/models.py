from enum import Enum
from typing import List, Optional

from pydantic import BaseModel


class Mode(str, Enum):
    DETECTION = "detection"
    SEGMENTATION = "segmentation"
    POSE = "pose"
    CLASSIFICATION = "classification"
    OBB = "obb"


class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


class DetectedObject(BaseModel):
    class_name: str
    confidence: float
    bbox: BoundingBox
    mask_coords: Optional[List[List[float]]] = None
    keypoints: Optional[List[List[float]]] = None  # [x, y, confidence] per keypoint
    obb: Optional[List[List[float]]] = None  # 4 rotated-box corners


class ClassPrediction(BaseModel):
    class_name: str
    confidence: float


class Metrics(BaseModel):
    total_objects: int
    avg_confidence: float
    processing_time_ms: float
    segmentation_area_px: Optional[float] = None


class InferenceResponse(BaseModel):
    mode: Mode
    objects: List[DetectedObject]
    predictions: List[ClassPrediction]
    metrics: Metrics
    image_width: int
    image_height: int


class PreloadedImage(BaseModel):
    id: str
    name: str
    num_objects: Optional[int] = None
    classes: Optional[List[str]] = None


class HealthResponse(BaseModel):
    status: str
    version: str
