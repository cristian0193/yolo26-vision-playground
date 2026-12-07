from pydantic import BaseModel
from typing import Optional, List
from enum import Enum


class AnalysisMode(str, Enum):
    DETECTION = "detection"
    SEGMENTATION = "segmentation"


class InferenceRequest(BaseModel):
    image_id: Optional[str] = None  # Para imágenes preloaded
    image_base64: Optional[str] = None  # Para imágenes uploadadas
    mode: AnalysisMode
    confidence_threshold: float = 0.5


class BoundingBox(BaseModel):
    x1: float
    y1: float
    x2: float
    y2: float


class DetectionObject(BaseModel):
    class_name: str
    confidence: float
    bbox: BoundingBox


class SegmentationObject(BaseModel):
    class_name: str
    confidence: float
    bbox: BoundingBox
    mask_coords: List[List[float]]  # Contornos de la máscara


class MetricsData(BaseModel):
    total_objects: int
    avg_confidence: float
    processing_time_ms: float
    segmentation_area_px: Optional[float] = None


class InferenceResponse(BaseModel):
    mode: AnalysisMode
    objects: List[DetectionObject | SegmentationObject]
    metrics: MetricsData
    visualized_image_base64: str
    image_width: int
    image_height: int


class PreloadedImage(BaseModel):
    id: str
    name: str
    path: str
    num_objects: Optional[int] = None
    classes: Optional[List[str]] = None


class HealthResponse(BaseModel):
    status: str
    version: str
