export const API = 'http://localhost:8000'

export type Mode = 'detection' | 'segmentation' | 'pose' | 'classification' | 'obb'

export const MODES: { value: Mode; title: string; text: string }[] = [
  { value: 'detection', title: 'Detección de objetos', text: 'Una caja por objeto: ¿dónde está?' },
  { value: 'segmentation', title: 'Segmentación de instancias', text: 'Una máscara por objeto a nivel de píxel: ¿qué píxeles son?' },
  { value: 'pose', title: 'Estimación de pose', text: 'Esqueleto de 17 puntos por persona: ¿cómo está posicionado el cuerpo?' },
  { value: 'classification', title: 'Clasificación', text: 'Qué es la imagen completa, con las 5 clases más probables (ImageNet).' },
  { value: 'obb', title: 'Cajas orientadas (OBB)', text: 'Cajas rotadas, entrenadas con imágenes aéreas (DOTA): úsalo con vistas desde arriba.' },
]

export interface PreloadedImage {
  id: string
  name: string
  num_objects: number
  classes: string[]
}

export interface DetectedObject {
  class_name: string
  confidence: number
  bbox: { x1: number; y1: number; x2: number; y2: number }
  mask_coords?: number[][] | null
  keypoints?: number[][] | null
  obb?: number[][] | null
}

export interface ClassPrediction {
  class_name: string
  confidence: number
}

export interface Metrics {
  total_objects: number
  avg_confidence: number
  processing_time_ms: number
  segmentation_area_px?: number | null
}

export interface InferenceResponse {
  mode: Mode
  objects: DetectedObject[]
  predictions: ClassPrediction[]
  metrics: Metrics
  image_width: number
  image_height: number
}

export const SKELETON: [number, number][] = [
  [0, 1], [0, 2], [1, 3], [2, 4], [5, 6], [5, 7], [7, 9], [6, 8], [8, 10],
  [5, 11], [6, 12], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
]

export function instanceColor(index: number): string {
  return `hsl(${(index * 137.5) % 360} 80% 55%)`
}
