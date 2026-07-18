import { useEffect, useState } from 'react'
import { getNodes, getMessages } from '../api'
import type { NodeData, MessageData } from '../types'

interface RouteRow {
  from: number
  to: number
  count: number
  avgRssi: number
}

export default function Routes() {
  const [nodes, setNodes] = useState<NodeData[]>([])
  const [routes, setRoutes] = useState<RouteRow[]>([])

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [n, m] = await Promise.all([getNodes(), getMessages()])
        if (cancelled) return
        setNodes(n)

        const map = new Map<string, { count: number; rssis: number[] }>()
        for (const msg of m) {
          for (let i = 0; i < msg.receivers.length; i++) {
            const key = `${msg.from}-${msg.receivers[i]}`
            const entry = map.get(key) || { count: 0, rssis: [] }
            entry.count++
            if (msg.rssis[i] !== undefined) entry.rssis.push(msg.rssis[i])
            map.set(key, entry)
          }
        }
        setRoutes(
          Array.from(map.entries()).map(([key, v]) => {
            const [from, to] = key.split('-').map(Number)
            return {
              from,
              to,
              count: v.count,
              avgRssi: v.rssis.length > 0 ? v.rssis.reduce((a, b) => a + b, 0) / v.rssis.length : 0,
            }
          }).sort((a, b) => b.count - a.count)
        )
      } catch { /* ignore */ }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const nodeMap = new Map(nodes.map(n => [n.nodeId, n]))

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Communication Routes</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <thead>
          <tr style={{ background: '#1a1a2e', color: '#fff' }}>
            <th style={th}>From</th>
            <th style={th}>To</th>
            <th style={th}>Messages</th>
            <th style={th}>Avg RSSI</th>
          </tr>
        </thead>
        <tbody>
          {routes.map((r, i) => {
            const fn = nodeMap.get(r.from)
            const tn = nodeMap.get(r.to)
            return (
              <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                <td style={td}>Node {r.from} (HW {fn?.hwId})</td>
                <td style={td}>Node {r.to} (HW {tn?.hwId})</td>
                <td style={td}>{r.count}</td>
                <td style={td}>{r.avgRssi.toFixed(1)} dBm</td>
              </tr>
            )
          })}
          {routes.length === 0 && (
            <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>No routes found</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

const th: React.CSSProperties = { padding: '0.6rem 0.8rem', textAlign: 'left', fontSize: '0.8rem', textTransform: 'uppercase' }
const td: React.CSSProperties = { padding: '0.5rem 0.8rem', fontSize: '0.9rem' }
