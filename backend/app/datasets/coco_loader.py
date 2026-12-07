from pathlib import Path
from typing import Dict, List, Optional

SAMPLES: Dict[str, Dict] = {
    "street_scene": {
        "name": "Calle - bus y personas",
        "num_objects": 8,
        "classes": ["bus", "person"],
    },
    "living_room": {
        "name": "Sala - objetos de interior",
        "num_objects": 14,
        "classes": ["person", "chair", "tv", "vase", "potted plant", "clock"],
    },
    "cats_couch": {
        "name": "Gatos en sofa - bordes complejos",
        "num_objects": 5,
        "classes": ["cat", "couch", "remote"],
    },
    "skier": {
        "name": "Esquiador - cuerpo completo",
        "num_objects": 2,
        "classes": ["person", "skis"],
    },
    "dog_cat": {
        "name": "Perro y gato - etiqueta unica vs. deteccion",
        "num_objects": 2,
        "classes": ["dog", "cat"],
    },
    "aerial_boats": {
        "name": "Vista aerea - barcos (cajas orientadas)",
        "num_objects": 190,
        "classes": ["ship"],
    },
}


class COCOLoader:
    def __init__(self, data_dir: Optional[str] = None):
        self.data_dir = Path(data_dir) if data_dir else Path(__file__).resolve().parents[2] / "data" / "coco_samples"
        self.data_dir.mkdir(parents=True, exist_ok=True)

    def get_available_images(self) -> List[Dict]:
        """Samples whose image file exists on disk."""
        return [
            {"id": image_id, **meta}
            for image_id, meta in SAMPLES.items()
            if (self.data_dir / f"{image_id}.jpg").exists()
        ]
