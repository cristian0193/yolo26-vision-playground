from fastapi import APIRouter, HTTPException, UploadFile, File, Form
import cv2
import numpy as np
from typing import Optional
from app.models import InferenceRequest, InferenceResponse, AnalysisMode
from app.ml.yolo_handler import YOLOHandler
from app.datasets.coco_loader import COCOLoader

router = APIRouter(prefix="/api/infer", tags=["inference"])

# Global YOLO handler (initialize once)
yolo_handler: Optional[YOLOHandler] = None
coco_loader = COCOLoader()


def get_yolo_handler() -> YOLOHandler:
    """Lazy load YOLO handler."""
    global yolo_handler
    if yolo_handler is None:
        yolo_handler = YOLOHandler(model_size="m")
    return yolo_handler


@router.post("", response_model=InferenceResponse)
async def run_inference(
    mode: str = Form(...),  # "detection" or "segmentation"
    confidence_threshold: float = Form(0.5),
    image_id: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    """Run inference on image using YOLOv26.

    Args:
        mode: "detection" or "segmentation"
        confidence_threshold: Confidence threshold (0.0 - 1.0)
        image_id: ID of preloaded image (mutually exclusive with file)
        file: Uploaded image file (mutually exclusive with image_id)
    """

    # Load image
    image_array = None

    if image_id:
        # Load from preloaded COCO samples
        image_path = coco_loader.data_dir / f"{image_id}.jpg"
        if not image_path.exists():
            raise HTTPException(status_code=404, detail=f"Image {image_id} not found")
        image_array = cv2.imread(str(image_path))

    elif file:
        # Load uploaded file
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        image_array = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    else:
        raise HTTPException(status_code=400, detail="Either image_id or file must be provided")

    if image_array is None or image_array.size == 0:
        raise HTTPException(status_code=400, detail="Failed to load image")

    # Get YOLO handler
    handler = get_yolo_handler()

    # Run inference
    if mode == "detection":
        result = handler.detect(image_array, conf=confidence_threshold)
        visualized = handler.visualize_detection(image_array, result["objects"])
    elif mode == "segmentation":
        result = handler.segment(image_array, conf=confidence_threshold)
        visualized = handler.visualize_segmentation(image_array, result["objects"])
    else:
        raise HTTPException(status_code=400, detail=f"Invalid mode: {mode}")

    # Convert image to base64
    visualized_b64 = handler.image_to_base64(visualized)

    # Build response
    return InferenceResponse(
        mode=AnalysisMode(mode),
        objects=result["objects"],
        metrics=result["metrics"],
        visualized_image_base64=visualized_b64,
        image_width=image_array.shape[1],
        image_height=image_array.shape[0]
    )
