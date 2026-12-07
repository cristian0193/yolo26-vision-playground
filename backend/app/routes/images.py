from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from app.datasets.coco_loader import COCOLoader
from app.models import PreloadedImage
from typing import List

router = APIRouter(prefix="/api/images", tags=["images"])
loader = COCOLoader()


@router.get("", response_model=List[PreloadedImage])
async def list_images():
    """Get list of available preloaded COCO images."""
    available_images = loader.get_available_images()

    return [
        PreloadedImage(
            id=img["id"],
            name=img["name"],
            path=img["path"],
            num_objects=img["num_objects_approx"],
            classes=img["classes"]
        )
        for img in available_images
    ]


@router.get("/{image_id}/file")
async def get_image_file(image_id: str):
    """Serve a preloaded image."""
    path = loader.data_dir / f"{image_id}.jpg"
    if not path.exists():
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(path, media_type="image/jpeg")
