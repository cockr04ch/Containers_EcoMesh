import { useState, useEffect } from 'react'
import type { SimConfig } from '../types'
import { fetchScenarios } from '../api'
import { Play, FlaskConical } from 'lucide-react'

const MODEM_PRESETS = ['LONG_FAST', 'LONG_MODERATE', 'MEDIUM_FAST', 'MEDIUM_MODERATE', 'SHORT_FAST', 'SHORT_MODERATE']
const REGIONS = ['US', 'EU_433', 'EU_863', 'CN', 'JP', 'ANZ', 'KR', 'TW', 'RU', 'IN']
const MODELS = ['0: Random', '1: Line-of-Sight', '2: Suburban', '3: Urban', '4: Dense Urban', '5: Default', '6: Custom']

const SCENARIO_PRESETS: Record<string, Partial<SimConfig>> = {
  tiny:   { nr_nodes: 3,  xsize: 5000,  ysize: 5000,  hop_limit: 3, simtime_min: 5  },
  small:  { nr_nodes: 5,  xsize: 10000, ysize: 10000, hop_limit: 3, simtime_min: 10 },
  medium: { nr_nodes: 10, xsize: 15000, ysize: 15000, hop_limit: 3, simtime_min: 30 },
  large:  { nr_nodes: 15, xsize: 20000, ysize: 20000, hop_limit: 4, simtime_min: 30 },
  dense:  { nr_nodes: 30, xsize: 15000, ysize: 15000, hop_limit: 3, simtime_min: 60 },
}

interface Props {
  onRun: (config: Partial<SimConfig>) => void
  loading: boolean
}

export default function ConfigPanel({ onRun, loading }: Props) {
  const [scenarios, setScenarios] = useState<string[]>([])
  const [nr_nodes, setNrNodes] = useState(10)
  const [xsize, setXsize] = useState(15000)
  const [ysize, setYsize] = useState(15000)
  const [hop_limit, setHopLimit] = useState(3)
  const [simtime_min, setSimtime] = useState(30)
  const [modem_preset, setModem] = useState('LONG_FAST')
  const [region, setRegion] = useState('US')
  const [pathloss_model, setModel] = useState(5)

  useEffect(() => {
    fetchScenarios().then(d => setScenarios(d.scenarios)).catch(() => {})
  }, [])

  const applyScenario = (name: string) => {
    const s = SCENARIO_PRESETS[name]
    if (s) {
      if (s.nr_nodes !== undefined) setNrNodes(s.nr_nodes)
      if (s.xsize !== undefined) setXsize(s.xsize)
      if (s.ysize !== undefined) setYsize(s.ysize)
      if (s.hop_limit !== undefined) setHopLimit(s.hop_limit)
      if (s.simtime_min !== undefined) setSimtime(s.simtime_min)
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-sm text-gray-400 uppercase tracking-wider">Configuration</h2>

      {scenarios.length > 0 && (
        <div>
          <label className="block text-xs text-gray-500 mb-1 flex items-center gap-1">
            <FlaskConical className="w-3 h-3" /> Quick Scenarios
          </label>
          <div className="flex flex-wrap gap-1">
            {scenarios.map(s => (
              <button key={s} onClick={() => applyScenario(s)}
                      className="text-xs px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs text-gray-500 mb-1">Nodes</label>
        <input type="range" min={2} max={50} value={nr_nodes} onChange={e => setNrNodes(+e.target.value)}
               className="w-full accent-blue-500" />
        <span className="text-sm text-gray-400">{nr_nodes}</span>
      </div>

      <div>
        <label className="block text-xs text-gray-500 mb-1">Area (m)</label>
        <div className="flex gap-2">
          <input type="number" value={xsize} onChange={e => setXsize(+e.target.value)}
                 className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-sm" placeholder="X size" />
          <input type="number" value={ysize} onChange={e => setYsize(+e.target.value)}
                 className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-sm" placeholder="Y size" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Hop Limit</label>
          <input type="number" min={1} max={7} value={hop_limit} onChange={e => setHopLimit(+e.target.value)}
                 className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-sm" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Duration (min)</label>
          <input type="number" min={0.1} value={simtime_min} onChange={e => setSimtime(+e.target.value)}
                 className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-sm" />
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-500 mb-1">Modem Preset</label>
        <select value={modem_preset} onChange={e => setModem(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-sm">
          {MODEM_PRESETS.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-xs text-gray-500 mb-1">Region</label>
        <select value={region} onChange={e => setRegion(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-sm">
          {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-xs text-gray-500 mb-1">Path Loss Model</label>
        <select value={pathloss_model} onChange={e => setModel(+e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-sm">
          {MODELS.map((m, i) => <option key={i} value={i}>{m}</option>)}
        </select>
      </div>

      <button onClick={() => onRun({ nr_nodes, xsize, ysize, hop_limit, simtime_min, modem_preset, region, pathloss_model })}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg px-4 py-2 transition-colors">
        <Play className="w-4 h-4" />
        {loading ? 'Running...' : 'Run Simulation'}
      </button>
    </div>
  )
}
