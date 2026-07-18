import { useEffect, useState } from 'react'
import { getMessages, getNodes } from '../api'
import type { MessageData, NodeData } from '../types'

export default function Messages() {
  const [messages, setMessages] = useState<MessageData[]>([])
  const [nodes, setNodes] = useState<NodeData[]>([])

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [m, n] = await Promise.all([getMessages(), getNodes()])
        if (!cancelled) { setMessages(m); setNodes(n) }
      } catch { /* ignore */ }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const nodeMap = new Map(nodes.map(n => [n.nodeId, n]))

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Messages</h1>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <span><strong>Total:</strong> {messages.length}</span>
        <span><strong>Delivered:</strong> {messages.filter(m => m.receivers.length > 0).length}</span>
        <span><strong>Not delivered:</strong> {messages.filter(m => m.receivers.length === 0).length}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {messages.map(m => {
          const fromNode = nodeMap.get(m.from)
          return (
            <div key={m.localId} style={{
              background: '#fff', borderRadius: 8, padding: '0.8rem 1rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              borderLeft: `4px solid ${m.receivers.length > 0 ? '#00d4aa' : '#e74c3c'}`
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span><strong>#{m.localId}</strong> — From <strong>Node {m.from}</strong> (HW {fromNode?.hwId})</span>
                <span style={{ fontSize: '0.8rem', color: '#888' }}>
                  Receivers: {m.receivers.length} | Avg RSSI: {m.rssis.length > 0
                    ? (m.rssis.reduce((a, b) => a + b, 0) / m.rssis.length).toFixed(1)
                    : '—'} dBm
                </span>
              </div>
              {m.receivers.length > 0 && (
                <div style={{ marginTop: '0.3rem', fontSize: '0.85rem', color: '#555' }}>
                  Received by: Node {m.receivers.join(', ')}
                </div>
              )}
            </div>
          )
        })}
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>No messages recorded</div>
        )}
      </div>
    </div>
  )
}
