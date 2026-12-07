#!/usr/bin/env python
"""Download the sample images: COCO val2017 plus one aerial image from Ultralytics."""
from pathlib import Path

import requests

COCO = "http://images.cocodataset.org/val2017/{}.jpg"

SAMPLES = {
    "street_scene.jpg": COCO.format("000000001584"),
    "living_room.jpg": COCO.format("000000000139"),
    "cats_couch.jpg": COCO.format("000000039769"),
    "skier.jpg": COCO.format("000000000785"),
    "dog_cat.jpg": COCO.format("000000401991"),
    "aerial_boats.jpg": "https://ultralytics.com/images/boats.jpg",
}


def main():
    out = Path(__file__).parent / "data" / "coco_samples"
    out.mkdir(parents=True, exist_ok=True)
    for name, url in SAMPLES.items():
        dest = out / name
        if dest.exists():
            print(f"skip {name}")
            continue
        r = requests.get(url, timeout=60)
        r.raise_for_status()
        dest.write_bytes(r.content)
        print(f"ok   {name}")


if __name__ == "__main__":
    main()
