import { useEffect, useRef, useState } from 'react'
import { API, PreloadedImage } from '../api'

interface Props {
  selectedId: string | null
  uploadedName: string | null
  onSelectPreloaded: (id: string) => void
  onUpload: (file: File) => void
  disabled?: boolean
}

export default function ImageSelector({ selectedId, uploadedName, onSelectPreloaded, onUpload, disabled }: Props) {
  const [images, setImages] = useState<PreloadedImage[]>([])
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch(`${API}/api/images`)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error('No se pudieron cargar las imágenes'))))
      .then(setImages)
      .catch(e => setError(e.message))
  }, [])

  return (
    <section>
      <h3 className="text-xs uppercase tracking-wider text-gray-400 mb-2">Imagen</h3>
      {error && <p className="text-red-400 text-sm mb-2">{error}</p>}
      <div className="grid grid-cols-3 gap-2">
        {images.map(img => (
          <button
            key={img.id}
            disabled={disabled}
            onClick={() => onSelectPreloaded(img.id)}
            title={img.name}
            className={`p-0 overflow-hidden rounded-md border-2 transition ${
              selectedId === img.id ? 'border-blue-500' : 'border-gray-700 hover:border-gray-500'
            }`}
          >
            <img src={`${API}/api/images/${img.id}/file`} alt={img.name} className="w-full h-16 object-cover block" />
          </button>
        ))}
      </div>
      {selectedId && (
        <p className="text-xs text-gray-400 mt-2">{images.find(i => i.id === selectedId)?.name}</p>
      )}
      <button
        disabled={disabled}
        onClick={() => fileRef.current?.click()}
        className={`mt-3 w-full text-sm border border-dashed rounded-md py-2 ${
          uploadedName ? 'border-blue-500 text-blue-300' : 'border-gray-600 text-gray-300'
        }`}
      >
        {uploadedName ? `Subida: ${uploadedName}` : '+ Subir nueva imagen'}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => {
          const f = e.target.files?.[0]
          if (f) onUpload(f)
          e.target.value = ''
        }}
      />
    </section>
  )
}
