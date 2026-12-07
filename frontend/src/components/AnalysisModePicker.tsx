import { Mode } from '../api'

interface Props {
  mode: Mode
  onModeChange: (m: Mode) => void
  disabled?: boolean
}

const OPTIONS: { value: Mode; title: string; text: string }[] = [
  { value: 'detection', title: 'Detección de objetos', text: 'Caja delimitadora por objeto: ¿dónde está?' },
  { value: 'segmentation', title: 'Segmentación de instancias', text: 'Máscara a nivel de píxel por objeto: ¿qué píxeles son?' },
]

export default function AnalysisModePicker({ mode, onModeChange, disabled }: Props) {
  return (
    <section>
      <h3 className="text-xs uppercase tracking-wider text-gray-400 mb-2">Nivel de análisis</h3>
      <div className="space-y-2">
        {OPTIONS.map(o => (
          <label
            key={o.value}
            className={`block rounded-md border p-2 cursor-pointer ${
              mode === o.value ? 'border-blue-500 bg-blue-500/10' : 'border-gray-700 hover:border-gray-500'
            }`}
          >
            <input
              type="radio"
              name="mode"
              className="mr-2"
              checked={mode === o.value}
              disabled={disabled}
              onChange={() => onModeChange(o.value)}
            />
            <span className="text-sm font-medium">{o.title}</span>
            <span className="block text-xs text-gray-400 ml-5">{o.text}</span>
          </label>
        ))}
      </div>
    </section>
  )
}
