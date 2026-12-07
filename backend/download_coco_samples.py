#!/usr/bin/env python
"""Download official COCO val2017 sample images."""
import requests
from pathlib import Path

SAMPLES = {
    "street_scene.jpg": "000000001584",
    "living_room.jpg": "000000000139",
    "cats_couch.jpg": "000000039769",
}


def main():
    out = Path(__file__).parent / "data" / "coco_samples"
    out.mkdir(parents=True, exist_ok=True)
    for name, coco_id in SAMPLES.items():
        dest = out / name
        if dest.exists():
            print(f"skip {name}")
            continue
        r = requests.get(f"http://images.cocodataset.org/val2017/{coco_id}.jpg", timeout=30)
        r.raise_for_status()
        dest.write_bytes(r.content)
        print(f"ok   {name}")


if __name__ == "__main__":
    main()
