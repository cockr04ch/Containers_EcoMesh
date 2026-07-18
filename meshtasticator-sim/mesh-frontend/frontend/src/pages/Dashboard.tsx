import { useEffect, useState, useCallback } from 'react'
import { getNodes, getMessages, getMetrics, getNodesStatus, sendCommand } from '../api'
import type { NodeData, MessageData, MetricsData, NodeStatus } from '../types'
import MeshGraph from '../components/MeshGraph'
import MetricsCard from '../components/MetricsCard'

export default function Dashboard() {
  const [nodes, setNodes] = useState<NodeData[]>([])
  const [messages, setMessages] = useState<MessageData[]>([])
  const [metrics, setMetrics] = useState<MetricsData | null>(null)
  const [nodeStatus, setNodeStatus] = useState<NodeStatus>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [n, m, r] = await Promise.all([getNodes(), getMessages(), getMetrics()])
        if (cancelled) return
        setNodes(n)
        setMessages(m)
        setMetrics(r.metrics as MetricsData)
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
      const status = await getNodesStatus()
      setNodeStatus(status)
    } catch (e) { alert(`Failed to ${action} node ${nodeId}: ${e}`) }
  }, [])

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>Waiting for simulation results...</div>
  }

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Dashboard</h1>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <MetricsCard label="Nodes" value={nodes.length} color="#3498db" />
        <MetricsCard label="Messages" value={metrics?.totalMessages ?? 0} color="#9b59b6" />
        <MetricsCard label="Delivery Rate" value={metrics ? `${(metrics.deliveryRate * 100).toFixed(1)}%` : '—'} color="#00d4aa" />
        <MetricsCard label="Avg Hops" value={metrics ? metrics.avgHops.toFixed(2) : '—'} color="#f39c12" />
        <MetricsCard label="Packets Tx" value={metrics?.totalPacketsTx ?? 0} color="#e74c3c" />
        <MetricsCard label="Packets Rx" value={metrics?.totalPacketsRx ?? 0} color="#2ecc71" />
      </div>

      <h2 style={{ margin: '0 0 0.8rem' }}>Node Controls</h2>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {nodes.map(n => {
          const st = nodeStatus[n.nodeId]
          const alive = st?.status === 'running'
          return (
            <div key={n.nodeId} style={{
              background: '#fff', borderRadius: 8, padding: '1rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)', flex: '1 1 200px',
              borderLeft: `4px solid ${alive ? '#2ecc71' : '#e74c3c'}`
            }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                Node {n.nodeId}
                <span style={{
                  display: 'inline-block', width: 10, height: 10, borderRadius: '50%',
                  marginLeft: 8, background: alive ? '#2ecc71' : '#e74c3c'
                }} />
              </div>
              <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem' }}>
                HW {n.hwId} · {alive ? 'Running' : 'Killed'}
              </div>
              <button
                onClick={() => handleCommand(n.nodeId, alive ? 'kill' : 'restore')}
                style={{
                  padding: '0.4rem 0.8rem', border: 'none', borderRadius: 6, cursor: 'pointer',
                  background: alive ? '#e74c3c' : '#2ecc71', color: '#fff', fontSize: '0.85rem'
                }}
              >
                {alive ? 'Kill' : 'Restore'}
              </button>
            </div>
          )
        })}
      </div>

      <MeshGraph nodes={nodes} messages={messages} />
    </div>
  )
}
