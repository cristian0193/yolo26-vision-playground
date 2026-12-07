import { useEffect, useState } from 'react'
import { API, InferenceResponse, Mode } from '../api'
import AnalysisModePicker from '../components/AnalysisModePicker'
import ImageSelector from '../components/ImageSelector'
import ResultsViewer from '../components/ResultsViewer'

export default function QualityControl() {
  const [mode, setMode] = useState<Mode>('detection')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [fileUrl, setFileUrl] = useState<string | null>(null)
  const [conf, setConf] = useState(0.4)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<InferenceResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => () => { if (fileUrl) URL.revokeObjectURL(fileUrl) }, [fileUrl])

  const imageUrl = fileUrl ?? (selectedId ? `${API}/api/images/${selectedId}/file` : null)

  const reset = () => { setResult(null); setError(null) }

  const run = async () => {
    if (!selectedId && !file) return
    setLoading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append('mode', mode)
      fd.append('confidence_threshold', String(conf))
      if (file) fd.append('file', file)
      else if (selectedId) fd.append('image_id', selectedId)
      const r = await fetch(`${API}/api/infer`, { method: 'POST', body: fd })
      if (!r.ok) throw new Error(`Error del servidor (${r.status})`)
      setResult(await r.json())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falló la inferencia')
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <header className="px-6 py-3 border-b border-gray-800 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold">Visión por computador · YOLO26</h1>
          <p className="text-xs text-gray-400">Detección de objetos vs. segmentación de instancias</p>
        </div>
        <label className="text-sm flex items-center gap-2">
          <span className="text-gray-400">Tarea</span>
          <select className="bg-gray-800 border border-gray-700 rounded px-2 py-1" defaultValue="qc">
            <option value="qc">Control de calidad visual</option>
          </select>
        </label>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 p-6 min-h-0">
        <div className="space-y-5">
          <AnalysisModePicker mode={mode} onModeChange={m => { setMode(m); reset() }} disabled={loading} />
          <ImageSelector
            selectedId={file ? null : selectedId}
            uploadedName={file?.name ?? null}
            disabled={loading}
            onSelectPreloaded={id => { setSelectedId(id); setFile(null); setFileUrl(null); reset() }}
            onUpload={f => { setFile(f); setFileUrl(URL.createObjectURL(f)); setSelectedId(null); reset() }}
          />
          <section>
            <h3 className="text-xs uppercase tracking-wider text-gray-400 mb-2">
              Umbral de confianza: {(conf * 100).toFixed(0)}%
            </h3>
            <input
              type="range" min="0.1" max="0.9" step="0.05" value={conf}
              onChange={e => setConf(parseFloat(e.target.value))}
              disabled={loading} className="w-full"
            />
          </section>
          <button
            onClick={run}
            disabled={loading || !imageUrl}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 rounded-md py-2 font-semibold"
          >
            {loading ? 'Analizando...' : 'Ejecutar análisis'}
          </button>
          {error && <p className="text-red-400 text-sm">{error}</p>}
        </div>

        <ResultsViewer imageUrl={imageUrl} result={result} loading={loading} />
      </main>
    </div>
  )
}
