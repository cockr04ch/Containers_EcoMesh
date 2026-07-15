import type { SimStats } from '../types'
import { Activity, Radio, Target, Clock, Zap, AlertTriangle, CheckCircle, MessageSquare } from 'lucide-react'

interface Props {
  stats: SimStats
}

const cards = [
  { label: 'Reachability', value: (s: SimStats) => `${(s.reachability * 100).toFixed(1)}%`, icon: Radio, color: 'text-green-400' },
  { label: 'Collision Rate', value: (s: SimStats) => `${(s.collisionRate * 100).toFixed(1)}%`, icon: AlertTriangle, color: 'text-red-400' },
  { label: 'Usefulness', value: (s: SimStats) => `${(s.usefulness * 100).toFixed(1)}%`, icon: Target, color: 'text-blue-400' },
  { label: 'Avg Delay', value: (s: SimStats) => `${s.meanDelay_ms.toFixed(0)} ms`, icon: Clock, color: 'text-yellow-400' },
  { label: 'Air Utilization', value: (s: SimStats) => `${(s.txAirUtilization * 100).toFixed(3)}%`, icon: Zap, color: 'text-purple-400' },
  { label: 'Messages', value: (s: SimStats) => `${s.nrMessages}`, icon: MessageSquare, color: 'text-cyan-400' },
  { label: 'Packets', value: (s: SimStats) => `${s.nrPackets}`, icon: Activity, color: 'text-gray-400' },
  { label: 'Received', value: (s: SimStats) => `${s.nrReceived}`, icon: CheckCircle, color: 'text-emerald-400' },
]

export default function StatsPanel({ stats }: Props) {
  return (
    <div className="p-4 border-b border-gray-800">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Statistics</h3>
      <div className="grid grid-cols-2 gap-2">
        {cards.map(c => {
          const Icon = c.icon
          return (
            <div key={c.label} className="bg-gray-900 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Icon className={`w-3 h-3 ${c.color}`} />
                <span className="text-xs text-gray-500">{c.label}</span>
              </div>
              <p className="text-lg font-bold text-gray-100">{c.value(stats)}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
