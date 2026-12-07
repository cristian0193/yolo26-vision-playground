import { MODES, Mode } from '../api'

interface Props {
  mode: Mode
  onModeChange: (m: Mode) => void
  disabled?: boolean
}

export default function AnalysisModePicker({ mode, onModeChange, disabled }: Props) {
  const current = MODES.find(m => m.value === mode)
  return (
    <section>
      <h3 className="text-xs uppercase tracking-wider text-gray-400 mb-2">Nivel de análisis</h3>
      <select
        value={mode}
        disabled={disabled}
        onChange={e => onModeChange(e.target.value as Mode)}
        className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-sm"
      >
        {MODES.map(m => (
          <option key={m.value} value={m.value}>{m.title}</option>
        ))}
      </select>
      <p className="text-xs text-gray-400 mt-2">{current?.text}</p>
    </section>
  )
}
