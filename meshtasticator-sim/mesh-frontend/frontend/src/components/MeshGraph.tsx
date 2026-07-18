import { useEffect, useRef } from 'react'
import { Network } from 'vis-network'
import { DataSet } from 'vis-data'
import type { NodeData, MessageData } from '../types'

interface Props {
  nodes: NodeData[]
  messages: MessageData[]
}

export default function MeshGraph({ nodes, messages }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current || nodes.length === 0) return

    const visNodes = new DataSet(
      nodes.map(n => ({
        id: n.nodeId,
        label: `Node ${n.nodeId}\nHW ${n.hwId}`,
        title: `HW ID: ${n.hwId}<br/>Role: ${n.role}<br/>Tx: ${n.stats.packetsTx}<br/>Rx: ${n.stats.packetsRx}`,
        x: n.position.x / 100,
        y: -n.position.y / 100,
        size: 25,
        color: {
          background: n.role === 'router' ? '#e74c3c' : n.role === 'repeater' ? '#f39c12' : '#3498db',
          border: '#2c3e50',
        },
        font: { color: '#fff', size: 11 },
        borderWidth: 2,
      }))
    )

    const pairs = new Set<string>()
    const edges: { from: number; to: number; color: string; width: number; dashes?: boolean; title: string }[] = []

    for (const msg of messages) {
      for (const rx of msg.receivers) {
        const key = [msg.from, rx].sort().join('-')
        if (pairs.has(key)) continue
        pairs.add(key)
        edges.push({
          from: msg.from,
          to: rx,
          color: { color: '#7f8c8d', highlight: '#00d4aa' },
          width: 1.5,
          title: `RX pair: ${msg.from} → ${rx}`,
        })
      }
    }

    const visEdges = new DataSet(edges)

    const network = new Network(
      containerRef.current,
      { nodes: visNodes, edges: visEdges },
      {
        physics: { solver: 'forceAtlas2Based', forceAtlas2Based: { gravitationalConstant: -40, springLength: 200 } },
        interaction: { hover: true, tooltipDelay: 200 },
        edges: { smooth: { type: 'continuous' } },
      }
    )

    return () => network.destroy()
  }, [nodes, messages])

  return (
    <div ref={containerRef} style={{ width: '100%', height: 500, border: '1px solid #ddd', borderRadius: 8, background: '#fff' }} />
  )
}
