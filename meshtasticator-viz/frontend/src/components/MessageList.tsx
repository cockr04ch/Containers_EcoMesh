import type { SimMessage } from '../types'
import { MessageSquare, ArrowRight } from 'lucide-react'

interface Props {
  messages: SimMessage[]
}

export default function MessageList({ messages }: Props) {
  const sorted = [...messages].sort((a, b) => a.seq - b.seq)

  return (
    <div className="p-4">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
        Messages ({sorted.length})
      </h3>
      {sorted.length === 0 && (
        <p className="text-sm text-gray-600">No messages generated</p>
      )}
      <div className="space-y-1.5 max-h-80 overflow-y-auto">
        {sorted.map(m => (
          <div key={m.seq} className="bg-gray-900 rounded px-3 py-2 text-xs">
            <div className="flex items-center gap-1 text-gray-300 mb-1">
              <MessageSquare className="w-3 h-3 text-cyan-400" />
              <span className="font-medium">#{m.seq}</span>
              <ArrowRight className="w-2.5 h-2.5 text-gray-600" />
              <span className="text-gray-500">N{m.from} → N{m.to}</span>
            </div>
            <div className="text-gray-500">
              Path: {m.path.map(id => `N${id}`).join(' → ')}
            </div>
            <div className="text-gray-500">
              {m.hop_count} hop{m.hop_count !== 1 ? 's' : ''} · {m.gen_time_ms.toFixed(0)} ms
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
