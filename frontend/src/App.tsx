import { useState, useEffect } from 'react'
import QualityControl from './pages/QualityControl'

function App() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Check if backend is running
    fetch('http://localhost:8000/health')
      .then(res => res.json())
      .then(() => {
        setLoading(false)
        setError(null)
      })
      .catch(() => {
        setLoading(false)
        setError('Backend not running. Make sure to start the FastAPI server on localhost:8000')
      })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-white">Loading...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center bg-red-900 p-8 rounded-lg max-w-md">
          <h2 className="text-2xl font-bold text-white mb-4">Connection Error</h2>
          <p className="text-red-200 mb-4">{error}</p>
          <div className="bg-black p-4 rounded text-left text-sm">
            <p className="text-gray-400">To start the backend:</p>
            <p className="text-green-400 mt-2">cd backend && pip install -r requirements.txt</p>
            <p className="text-green-400">python run.py</p>
          </div>
        </div>
      </div>
    )
  }

  return <QualityControl />
}

export default App
