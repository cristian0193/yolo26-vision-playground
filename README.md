# yolo26-vision-playground

Aplicación académica para comparar **detección de objetos** (cajas) y **segmentación de instancias** (máscaras por píxel) con YOLO26.

- **Backend:** FastAPI + Ultralytics (`yolo26m.pt` y `yolo26m-seg.pt`, se descargan solos la primera vez).
- **Frontend:** React + TypeScript + Vite + Tailwind. Las cajas y máscaras se dibujan en el navegador sobre la imagen original.
- **Imágenes:** 5 ejemplos de COCO val2017, una vista aérea de Ultralytics para OBB y subida propia.

## Niveles de análisis

El nivel se elige en una lista desplegable. Todos usan pesos oficiales de YOLO26 (tamaño `m`) que se descargan solos la primera vez.

| Nivel | Modelo | Qué devuelve |
|---|---|---|
| Detección de objetos | `yolo26m` | Una caja por objeto (80 clases COCO) |
| Segmentación de instancias | `yolo26m-seg` | Una máscara a nivel de píxel por objeto |
| Estimación de pose | `yolo26m-pose` | Esqueleto de 17 puntos por persona |
| Clasificación | `yolo26m-cls` | Las 5 clases más probables de la imagen (ImageNet) |
| Cajas orientadas (OBB) | `yolo26m-obb` | Cajas rotadas; entrenado con imágenes aéreas (DOTA) |

## Vista previa

![Detección de objetos](docs/detection.jpg)
![Segmentación de instancias](docs/segmentation.jpg)
![Estimación de pose](docs/pose.jpg)
![Clasificación](docs/classification.jpg)
![Cajas orientadas](docs/obb.jpg)

## Requisitos

- Python 3.10–3.12 (PyTorch no publica ruedas para Python 3.13 en Mac Intel).
- Node.js 18+.

## Backend

```bash
cd backend
python3.12 -m venv venv
./venv/bin/pip install -r requirements.txt
./venv/bin/python download_coco_samples.py
./venv/bin/python run.py
```

API en `http://localhost:8000` (documentación en `/docs`).

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`.

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Estado |
| GET | `/api/images` | Imágenes precargadas |
| GET | `/api/images/{id}/file` | Imagen original |
| POST | `/api/infer` | Form: `mode` (`detection` \| `segmentation` \| `pose` \| `classification` \| `obb`), `confidence_threshold`, y `image_id` **o** `file` |

La respuesta incluye `objects` (clase, confianza, caja y, según el modo, `mask_coords`, `keypoints` o `obb` en píxeles de la imagen original), `predictions` (top-5 en clasificación), métricas y tamaño de imagen.
