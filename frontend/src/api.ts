export const API = 'http://localhost:8000'

export type Mode = 'detection' | 'segmentation'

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
  mask_coords?: number[][]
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
  metrics: Metrics
  image_width: number
  image_height: number
}

export function instanceColor(index: number): string {
  return `hsl(${(index * 137.5) % 360} 80% 55%)`
}
