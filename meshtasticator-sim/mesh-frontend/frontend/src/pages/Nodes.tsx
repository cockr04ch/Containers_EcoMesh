import { useEffect, useState, useCallback } from 'react'
import { getNodes, getNodesStatus, sendCommand } from '../api'
import type { NodeData, NodeStatus } from '../types'

export default function Nodes() {
  const [nodes, setNodes] = useState<NodeData[]>([])
  const [nodeStatus, setNodeStatus] = useState<NodeStatus>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const n = await getNodes()
        if (!cancelled) setNodes(n)
      } catch { /* retry */ } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    const interval = setInterval(async () => {
      try { setNodeStatus(await getNodesStatus()) } catch { /* ignore */ }
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleCommand = useCallback(async (nodeId: number, action: string) => {
    try {
      await sendCommand(action, nodeId)
      setNodeStatus(await getNodesStatus())
    } catch (e) { alert(`Failed to ${action} node ${nodeId}: ${e}`) }
  }, [])

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>Loading...</div>

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Nodes</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <thead>
          <tr style={{ background: '#1a1a2e', color: '#fff' }}>
            <th style={th}>ID</th>
            <th style={th}>HW ID</th>
            <th style={th}>Role</th>
            <th style={th}>Position</th>
            <th style={th}>Status</th>
            <th style={th}>Tx</th>
            <th style={th}>Rx</th>
            <th style={th}>Bad</th>
            <th style={th}>Dupe</th>
            <th style={th}>Relay</th>
            <th style={th}>Action</th>
          </tr>
        </thead>
        <tbody>
          {nodes.map(n => {
            const st = nodeStatus[n.nodeId]
            const alive = st?.status === 'running'
            return (
              <tr key={n.nodeId} style={{ borderBottom: '1px solid #eee' }}>
                <td style={td}>{n.nodeId}</td>
                <td style={td}>{n.hwId}</td>
                <td style={td}>{n.role}</td>
                <td style={td}>({n.position.x.toFixed(0)}, {n.position.y.toFixed(0)})</td>
                <td style={td}>
                  <span style={{
                    display: 'inline-block', width: 10, height: 10, borderRadius: '50%',
                    background: alive ? '#2ecc71' : '#e74c3c', marginRight: 6, verticalAlign: 'middle'
                  }} />
                  {alive ? 'Running' : 'Killed'}
                </td>
                <td style={td}>{n.stats.packetsTx}</td>
                <td style={td}>{n.stats.packetsRx}</td>
                <td style={{ ...td, color: n.stats.packetsRxBad > 0 ? '#e74c3c' : 'inherit' }}>{n.stats.packetsRxBad}</td>
                <td style={td}>{n.stats.packetsRxDupe}</td>
                <td style={td}>{n.stats.packetsTxRelay}</td>
                <td style={td}>
                  <button
                    onClick={() => handleCommand(n.nodeId, alive ? 'kill' : 'restore')}
                    style={{
                      padding: '0.3rem 0.6rem', border: 'none', borderRadius: 4, cursor: 'pointer',
                      background: alive ? '#e74c3c' : '#2ecc71', color: '#fff', fontSize: '0.8rem'
                    }}
                  >
                    {alive ? 'Kill' : 'Restore'}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

const th: React.CSSProperties = { padding: '0.6rem 0.8rem', textAlign: 'left', fontSize: '0.8rem', textTransform: 'uppercase' }
const td: React.CSSProperties = { padding: '0.5rem 0.8rem', fontSize: '0.9rem' }
