from typing import Optional

import cv2
import numpy as np
from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.datasets.coco_loader import COCOLoader
from app.ml.yolo_handler import YOLOHandler
from app.models import InferenceResponse, Mode

router = APIRouter(prefix="/api/infer", tags=["inference"])

coco_loader = COCOLoader()
_handler: Optional[YOLOHandler] = None


def get_handler() -> YOLOHandler:
    global _handler
    if _handler is None:
        _handler = YOLOHandler(model_size="m")
    return _handler


@router.post("", response_model=InferenceResponse)
async def run_inference(
    mode: str = Form(...),
    confidence_threshold: float = Form(0.5),
    image_id: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
):
    """Run a YOLO26 task on a preloaded image (`image_id`) or an uploaded `file`."""
    try:
        task = Mode(mode)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid mode: {mode}")

    if image_id:
        path = coco_loader.data_dir / f"{image_id}.jpg"
        if not path.exists():
            raise HTTPException(status_code=404, detail=f"Image {image_id} not found")
        image = cv2.imread(str(path))
    elif file:
        data = np.frombuffer(await file.read(), np.uint8)
        image = cv2.imdecode(data, cv2.IMREAD_COLOR)
    else:
        raise HTTPException(status_code=400, detail="Either image_id or file must be provided")

    if image is None or image.size == 0:
        raise HTTPException(status_code=400, detail="Failed to load image")

    result = get_handler().run(image, task, confidence_threshold)
    return InferenceResponse(
        mode=task,
        image_width=image.shape[1],
        image_height=image.shape[0],
        **result,
    )
