import { useState, useCallback } from 'react'
import type { SimResult, SimConfig } from './types'
import { runSimulation } from './api'
import ConfigPanel from './components/ConfigPanel'
import SimulationCanvas from './components/SimulationCanvas'
import StatsPanel from './components/StatsPanel'
import MessageList from './components/MessageList'
import { Play, Loader2 } from 'lucide-react'

export default function App() {
  const [result, setResult] = useState<SimResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleRun = useCallback(async (config: Partial<SimConfig>) => {
    setLoading(true)
    setError(null)
    try {
      const data = await runSimulation(config)
      setResult(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-gray-800 px-6 py-4 flex items-center gap-4">
        <h1 className="text-xl font-bold tracking-tight">Meshtastic Mesh Visualizer</h1>
        {loading && <Loader2 className="w-5 h-5 animate-spin text-blue-400" />}
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-80 border-r border-gray-800 p-4 overflow-y-auto flex-shrink-0">
          <ConfigPanel onRun={handleRun} loading={loading} />
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden">
          {error && (
            <div className="bg-red-900/50 border-b border-red-800 px-6 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          {!result && !loading && (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center space-y-3">
                <Play className="w-12 h-12 mx-auto opacity-40" />
                <p className="text-lg">Configure your simulation and press Run</p>
              </div>
            </div>
          )}

          {loading && !result && (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center space-y-3">
                <Loader2 className="w-12 h-12 mx-auto animate-spin text-blue-400" />
                <p className="text-lg">Simulating mesh network...</p>
              </div>
            </div>
          )}

          {result && (
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
              <div className="flex-1 min-h-[400px]">
                <SimulationCanvas result={result} />
              </div>
              <div className="w-80 border-l border-gray-800 overflow-y-auto flex-shrink-0">
                <StatsPanel stats={result.stats} />
                <MessageList messages={result.messages} />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
