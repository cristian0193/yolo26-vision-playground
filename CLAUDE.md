# yolo26-vision-playground

Open playground to compare computer vision tasks with YOLO26. It offers five analysis levels chosen from a dropdown: detection, segmentation, pose, classification and oriented boxes (OBB), all using official generic YOLO26 weights. Keep naming and copy use-case agnostic.

## Stack

- Backend: FastAPI + Ultralytics in `backend/`. One weight file per mode (`yolo26m`, `-seg`, `-pose`, `-cls`, `-obb`), loaded lazily on first use and downloaded into the working directory.
- Frontend: React 18 + TypeScript + Vite + Tailwind in `frontend/`. Boxes and masks are drawn client-side as an SVG over the original image.

## Commands

```bash
# Backend (from backend/)
python3.12 -m venv venv && ./venv/bin/pip install -r requirements.txt
./venv/bin/python download_coco_samples.py
./venv/bin/python run.py            # http://localhost:8000, docs at /docs

# Frontend (from frontend/)
npm install
npm run dev                         # http://localhost:5173
npx tsc --noEmit                    # type-check
```

## Conventions and gotchas

- Use Python 3.10-3.12. PyTorch has no wheels for Python 3.13 on Intel Macs, and `requirements.txt` pins `torch==2.2.2` and `numpy<2` for that reason.
- Each task needs its own weights; a detection model cannot produce masks or keypoints. Mask polygons come from `result.masks.xy` (already in original-image pixels), never from the raw mask tensor.
- All modes share one response schema (`backend/app/models.py`): `objects` carry optional `mask_coords`, `keypoints` or `obb`; classification fills `predictions` (top-5) instead. Adding a mode means: `Mode` enum, `WEIGHT_SUFFIX` in `yolo_handler.py`, a branch in `run()`, and `MODES` plus rendering in the frontend.
- OBB weights are trained on aerial imagery (DOTA) and return almost nothing on ordinary photos; the UI says so.
- Preloaded images live in `backend/data/coco_samples/` (git-ignored, fetched by the download script). Their metadata is in `SAMPLES` in `backend/app/datasets/coco_loader.py`; add new samples there and in `download_coco_samples.py`.
- The frontend talks to the API at `http://localhost:8000` (constant in `frontend/src/api.ts`).

## Layout

- `backend/app/routes/` endpoints (`health`, `images`, `inference`), `backend/app/ml/yolo_handler.py` inference, `backend/app/models.py` schemas.
- `frontend/src/pages/Playground.tsx` main page; `frontend/src/components/` selectors and the results viewer.
