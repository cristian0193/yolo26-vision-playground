# yolo26-vision-playground

Aplicación académica para comparar **detección de objetos** (cajas) y **segmentación de instancias** (máscaras por píxel) con YOLO26. Tarea disponible: *Control de calidad visual*.

- **Backend:** FastAPI + Ultralytics (`yolo26m.pt` y `yolo26m-seg.pt`, se descargan solos la primera vez).
- **Frontend:** React + TypeScript + Vite + Tailwind. Las cajas y máscaras se dibujan en el navegador sobre la imagen original.
- **Imágenes:** 3 ejemplos de COCO val2017 más subida propia.

## Vista previa

**Segmentación de instancias:** una máscara por objeto, con contorno real y detalle por instancia en el panel derecho.

![Segmentación de instancias](docs/segmentation.jpg)

**Detección de objetos:** una caja por objeto. Al pasar el cursor sobre un objeto o su fila, se resalta y el resto se atenúa.

![Detección de objetos](docs/detection.jpg)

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
| POST | `/api/infer` | Form: `mode` (`detection` \| `segmentation`), `confidence_threshold`, y `image_id` **o** `file` |

La respuesta incluye objetos (clase, confianza, caja y, en segmentación, polígono `mask_coords` en píxeles de la imagen original), métricas y tamaño de imagen.

## Detección vs. segmentación

- **Detección:** ¿dónde está cada objeto? Una caja por instancia.
- **Segmentación de instancias:** ¿qué píxeles son de cada objeto? Una máscara por instancia, útil cuando las cajas se solapan o el contorno importa.
