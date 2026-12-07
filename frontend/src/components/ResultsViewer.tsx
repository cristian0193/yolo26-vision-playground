import { useState } from 'react'
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch'
import { DetectedObject, InferenceResponse, instanceColor } from '../api'

interface Props {
  imageUrl: string | null
  result: InferenceResponse | null
  loading: boolean
}

export default function ResultsViewer({ imageUrl, result, loading }: Props) {
  const [hover, setHover] = useState<number | null>(null)

  if (!imageUrl) {
    return (
      <div className="h-full min-h-[320px] flex items-center justify-center text-gray-500 border border-dashed border-gray-700 rounded-lg">
        Selecciona o sube una imagen para empezar
      </div>
    )
  }

  const objects: DetectedObject[] = result?.objects ?? []
  const w = result?.image_width
  const h = result?.image_height
  const stroke = w ? Math.max(2, w / 300) : 2
  const font = w ? Math.max(12, w / 45) : 12

  return (
    <div className="h-full grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-4 min-h-0">
      <div className="relative bg-black rounded-lg overflow-hidden min-h-[320px]">
        <TransformWrapper minScale={0.5} maxScale={6} wheel={{ step: 0.1 }}>
          <TransformComponent wrapperStyle={{ width: '100%' }} contentStyle={{ width: '100%' }}>
            <div className="relative w-full">
              <img src={imageUrl} alt="Imagen analizada" className="block w-full h-auto" />
              {result && w && h && (
                <svg viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 w-full h-full">
                  {objects.map((o, i) => {
                    const c = instanceColor(i)
                    const active = hover === null || hover === i
                    const { x1, y1, x2, y2 } = o.bbox
                    const poly = o.mask_coords?.map(p => p.join(',')).join(' ')
                    return (
                      <g
                        key={i}
                        opacity={active ? 1 : 0.15}
                        onMouseEnter={() => setHover(i)}
                        onMouseLeave={() => setHover(null)}
                      >
                        {result.mode === 'segmentation' && poly ? (
                          <polygon
                            points={poly}
                            fill={c}
                            fillOpacity={hover === i ? 0.55 : 0.35}
                            stroke={c}
                            strokeWidth={stroke}
                          />
                        ) : (
                          <rect
                            x={x1}
                            y={y1}
                            width={x2 - x1}
                            height={y2 - y1}
                            fill={c}
                            fillOpacity={hover === i ? 0.2 : 0.05}
                            stroke={c}
                            strokeWidth={stroke}
                          />
                        )}
                        <text
                          x={x1}
                          y={Math.max(font, y1 - 4)}
                          fontSize={font}
                          fill="white"
                          stroke="black"
                          strokeWidth={font / 6}
                          paintOrder="stroke"
                        >
                          {o.class_name} {(o.confidence * 100).toFixed(0)}%
                        </text>
                      </g>
                    )
                  })}
                </svg>
              )}
            </div>
          </TransformComponent>
        </TransformWrapper>
        {loading && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white">
            Ejecutando modelo...
          </div>
        )}
        <p className="absolute bottom-2 left-3 text-xs text-gray-400 pointer-events-none">
          Rueda: zoom · Arrastrar: mover
        </p>
      </div>

      <aside className="bg-gray-800 rounded-lg p-3 overflow-y-auto max-h-[78vh]">
        {!result ? (
          <p className="text-sm text-gray-400">Ejecuta el análisis para ver el detalle por objeto.</p>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2 mb-3 text-center">
              <Stat label="Objetos" value={String(result.metrics.total_objects)} />
              <Stat label="Conf. media" value={`${(result.metrics.avg_confidence * 100).toFixed(0)}%`} />
              <Stat label="Tiempo" value={`${result.metrics.processing_time_ms.toFixed(0)} ms`} />
            </div>
            {result.metrics.segmentation_area_px != null && (
              <p className="text-xs text-gray-400 mb-3">
                Área segmentada total: {Math.round(result.metrics.segmentation_area_px).toLocaleString()} px
              </p>
            )}
            <ul className="space-y-1">
              {objects.map((o, i) => (
                <li
                  key={i}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  className={`rounded p-2 text-sm cursor-default ${hover === i ? 'bg-gray-600' : 'bg-gray-900'}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <span className="inline-block w-3 h-3 rounded-sm" style={{ background: instanceColor(i) }} />
                      {o.class_name}
                    </span>
                    <span className="font-mono">{(o.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-1 bg-gray-700 rounded mt-1">
                    <div className="h-1 rounded" style={{ width: `${o.confidence * 100}%`, background: instanceColor(i) }} />
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1 font-mono">
                    {Math.round(o.bbox.x2 - o.bbox.x1)}×{Math.round(o.bbox.y2 - o.bbox.y1)} px
                    {o.mask_coords ? ` · ${o.mask_coords.length} vértices` : ''}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-900 rounded p-2">
      <p className="text-[10px] uppercase text-gray-400">{label}</p>
      <p className="text-lg font-bold">{value}</p>
    </div>
  )
}
