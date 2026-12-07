# yolo26-vision-playground

Academic playground to compare computer vision tasks with YOLO26. Current task: **visual quality control**, with two analysis levels: object detection (boxes) and instance segmentation (pixel masks). The task selector is meant to grow with more tasks later; do not couple code or naming to a single task.

## Stack

- Backend: FastAPI + Ultralytics in `backend/`. Weights `yolo26m.pt` (detection) and `yolo26m-seg.pt` (segmentation) download on first run into the working directory.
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
- Segmentation needs the `-seg` weights; a detection model cannot produce masks. Mask polygons come from `result.masks.xy` (already in original-image pixels), never from the raw mask tensor.
- Preloaded images live in `backend/data/coco_samples/` (git-ignored, fetched by the download script). Their metadata is in `backend/app/datasets/coco_loader.py`; add new samples in both places.
- The frontend talks to the API at `http://localhost:8000` (constant in `frontend/src/api.ts`).
- `/api/infer` still returns `visualized_image_base64`, which the frontend no longer uses.

## Layout

- `backend/app/routes/` endpoints (`health`, `images`, `inference`), `backend/app/ml/yolo_handler.py` inference, `backend/app/models.py` schemas.
- `frontend/src/pages/QualityControl.tsx` main page; `frontend/src/components/` selectors and the results viewer.
