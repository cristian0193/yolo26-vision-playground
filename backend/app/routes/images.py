from typing import List

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.datasets.coco_loader import COCOLoader
from app.models import PreloadedImage

router = APIRouter(prefix="/api/images", tags=["images"])
loader = COCOLoader()


@router.get("", response_model=List[PreloadedImage])
async def list_images():
    """Preloaded sample images."""
    return [PreloadedImage(**img) for img in loader.get_available_images()]


@router.get("/{image_id}/file")
async def get_image_file(image_id: str):
    """Serve a preloaded image."""
    path = loader.data_dir / f"{image_id}.jpg"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(path, media_type="image/jpeg")
