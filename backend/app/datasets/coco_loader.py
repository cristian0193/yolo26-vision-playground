from pathlib import Path
from typing import Dict, List, Optional
import cv2


COCO_SAMPLES_DATA = {
    "street_scene": {
        "name": "Calle - bus y personas",
        "description": "COCO val2017 #1584. Escena urbana con bus y varias personas.",
        "num_objects_approx": 8,
        "classes": ["bus", "person"]
    },
    "living_room": {
        "name": "Sala - objetos de interior",
        "description": "COCO val2017 #139. Interior con muchos objetos de distinto tamano.",
        "num_objects_approx": 14,
        "classes": ["person", "chair", "tv", "vase", "potted plant", "clock"]
    },
    "cats_couch": {
        "name": "Gatos en sofa - bordes complejos",
        "description": "COCO val2017 #39769. Ideal para comparar caja vs mascara.",
        "num_objects_approx": 5,
        "classes": ["cat", "couch", "remote"]
    }
}


class COCOLoader:
    def __init__(self, data_dir: str | None = None):
        self.data_dir = Path(data_dir) if data_dir else Path(__file__).resolve().parents[2] / "data" / "coco_samples"
        self.data_dir.mkdir(parents=True, exist_ok=True)

    def get_available_images(self) -> List[Dict]:
        """Get list of available preloaded images."""
        images = []

        for image_id, metadata in COCO_SAMPLES_DATA.items():
            image_path = self.data_dir / f"{image_id}.jpg"

            # Check if image exists
            if image_path.exists():
                images.append({
                    "id": image_id,
                    "name": metadata["name"],
                    "description": metadata["description"],
                    "path": str(image_path),
                    "num_objects_approx": metadata["num_objects_approx"],
                    "classes": metadata["classes"],
                    "exists": True
                })
            else:
                images.append({
                    "id": image_id,
                    "name": metadata["name"],
                    "description": metadata["description"],
                    "path": str(image_path),
                    "num_objects_approx": metadata["num_objects_approx"],
                    "classes": metadata["classes"],
                    "exists": False
                })

        return [img for img in images if img["exists"]]  # Only return existing ones

    def load_image(self, image_id: str) -> Optional[bytes]:
        """Load image file and return as bytes."""
        image_path = self.data_dir / f"{image_id}.jpg"

        if image_path.exists():
            with open(image_path, "rb") as f:
                return f.read()

        return None

    def get_metadata(self, image_id: str) -> Optional[Dict]:
        """Get metadata for a specific image."""
        if image_id not in COCO_SAMPLES_DATA:
            return None

        image_path = self.data_dir / f"{image_id}.jpg"

        if not image_path.exists():
            return None

        metadata = COCO_SAMPLES_DATA[image_id]

        return {
            "id": image_id,
            "name": metadata["name"],
            "description": metadata["description"],
            "path": str(image_path),
            "num_objects_approx": metadata["num_objects_approx"],
            "classes": metadata["classes"]
        }


def download_coco_samples():
    """Download sample COCO images from public source (placeholder).

    Note: This is a placeholder. In production, you would:
    1. Download from https://cocodataset.org/
    2. Or use a subset downloader
    3. Store images in backend/data/coco_samples/
    """
    print("Note: Please manually download COCO sample images and place in backend/data/coco_samples/")
    print("Supported filenames: street_scene.jpg, kitchen_objects.jpg, animal_wildlife.jpg")
