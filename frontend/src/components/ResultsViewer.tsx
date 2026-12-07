import { useState } from 'react'
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch'
import { DetectedObject, InferenceResponse, SKELETON, instanceColor } from '../api'

interface Props {
  imageUrl: string | null
  result: InferenceResponse | null
  loading: boolean
}

const KEYPOINT_MIN_CONF = 0.5
const MAX_LABELS = 30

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
  const showLabels = objects.length <= MAX_LABELS

  return (
    <div className="h-full grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-4 min-h-0">
      <div className={`relative bg-black rounded-lg overflow-hidden min-h-[320px] self-start ${
          result?.mode === 'classification' ? 'ring-2 ring-blue-500' : ''
        }`}>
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
                    const pts = (p?: number[][] | null) => p?.map(q => `${q[0]},${q[1]}`).join(' ')
                    const hot = hover === i
                    return (
                      <g
                        key={i}
                        opacity={active ? 1 : 0.15}
                        onMouseEnter={() => setHover(i)}
                        onMouseLeave={() => setHover(null)}
                      >
                        {result.mode === 'segmentation' && o.mask_coords ? (
                          <polygon points={pts(o.mask_coords)} fill={c} fillOpacity={hot ? 0.55 : 0.35} stroke={c} strokeWidth={stroke} />
                        ) : result.mode === 'obb' && o.obb ? (
                          <polygon points={pts(o.obb)} fill={c} fillOpacity={hot ? 0.3 : 0.1} stroke={c} strokeWidth={stroke} />
                        ) : (
                          <rect
                            x={x1} y={y1} width={x2 - x1} height={y2 - y1}
                            fill={c} fillOpacity={hot ? 0.2 : 0.05}
                            stroke={c} strokeWidth={result.mode === 'pose' ? stroke / 2 : stroke}
                            strokeDasharray={result.mode === 'pose' ? `${stroke * 3} ${stroke * 2}` : undefined}
                          />
                        )}
                        {result.mode === 'pose' && o.keypoints && (
                          <>
                            {SKELETON.map(([a, b], k) => {
                              const p = o.keypoints![a]
                              const q = o.keypoints![b]
                              if (p[2] < KEYPOINT_MIN_CONF || q[2] < KEYPOINT_MIN_CONF) return null
                              return <line key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={c} strokeWidth={stroke * 1.5} strokeLinecap="round" />
                            })}
                            {o.keypoints.map((p, k) =>
                              p[2] < KEYPOINT_MIN_CONF ? null : (
                                <circle key={k} cx={p[0]} cy={p[1]} r={stroke * 2} fill="white" stroke={c} strokeWidth={stroke / 2} />
                              ),
                            )}
                          </>
                        )}
                        {showLabels && (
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
                        )}
                      </g>
                    )
                  })}
                </svg>
              )}
            </div>
          </TransformComponent>
        </TransformWrapper>
        {result?.mode === 'classification' && result.predictions[0] && (
          <div className="absolute top-3 left-3 max-w-[70%] pointer-events-none bg-black/75 border border-blue-400 rounded-md px-3 py-2">
            <p className="text-[10px] uppercase tracking-wide text-blue-300">Etiqueta de la imagen completa</p>
            <p className="text-xl font-bold capitalize leading-tight">
              {result.predictions[0].class_name}{' '}
              <span className="text-blue-300 text-base font-mono">
                {(result.predictions[0].confidence * 100).toFixed(0)}%
              </span>
            </p>
            <p className="text-[11px] text-gray-300 mt-1">
              También: {result.predictions.slice(1, 3).map(p => `${p.class_name} ${(p.confidence * 100).toFixed(0)}%`).join(' · ')}
            </p>
          </div>
        )}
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
          <p className="text-sm text-gray-400">Ejecuta el análisis para ver el detalle.</p>
        ) : result.mode === 'classification' ? (
          <Classification result={result} />
        ) : (
          <Objects result={result} objects={objects} hover={hover} setHover={setHover} />
        )}
      </aside>
    </div>
  )
}

function Classification({ result }: { result: InferenceResponse }) {
  const top = result.predictions[0]
  return (
    <>
      <div className="grid grid-cols-2 gap-2 mb-3 text-center">
        <Stat label="Clase principal" value={top?.class_name ?? '-'} small />
        <Stat label="Tiempo" value={`${result.metrics.processing_time_ms.toFixed(0)} ms`} />
      </div>
      <p className="text-xs text-gray-400 mb-2">Top 5 (ImageNet)</p>
      <ul className="space-y-2">
        {result.predictions.map((p, i) => (
          <li key={i} className="bg-gray-900 rounded p-2 text-sm">
            <div className="flex justify-between">
              <span>{p.class_name}</span>
              <span className="font-mono">{(p.confidence * 100).toFixed(1)}%</span>
            </div>
            <div className="h-1 bg-gray-700 rounded mt-1">
              <div className="h-1 rounded bg-blue-500" style={{ width: `${p.confidence * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

function Objects({
  result,
  objects,
  hover,
  setHover,
}: {
  result: InferenceResponse
  objects: DetectedObject[]
  hover: number | null
  setHover: (i: number | null) => void
}) {
  return (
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
      {objects.length === 0 && (
        <p className="text-sm text-amber-300">
          {result.mode === 'obb'
            ? 'Sin resultados: este modelo se entrenó con imágenes aéreas, así que casi no detecta nada en fotos comunes.'
            : 'Sin resultados con este umbral. Prueba a bajarlo.'}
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
              {o.keypoints ? ` · ${o.keypoints.filter(k => k[2] >= KEYPOINT_MIN_CONF).length}/17 puntos visibles` : ''}
              {o.obb ? ' · caja rotada' : ''}
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}

function Stat({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="bg-gray-900 rounded p-2">
      <p className="text-[10px] uppercase text-gray-400">{label}</p>
      <p className={`font-bold ${small ? 'text-sm capitalize' : 'text-lg'}`}>{value}</p>
    </div>
  )
}
