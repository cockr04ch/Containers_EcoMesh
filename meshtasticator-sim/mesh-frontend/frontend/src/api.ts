import type { NodeData, MessageData, MetricsData, NodeStatus } from './types'

const BASE = '/api'

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export async function getNodes(): Promise<NodeData[]> {
  return fetchJson<NodeData[]>(`${BASE}/nodes`)
}

export async function getMessages(): Promise<MessageData[]> {
  return fetchJson<MessageData[]>(`${BASE}/messages`)
}

export async function getMetrics(): Promise<{ config: Record<string, unknown>; metrics: MetricsData }> {
  return fetchJson(`${BASE}/metrics`)
}

export async function getStatus(): Promise<{ ready: boolean }> {
  return fetchJson(`${BASE}/status`)
}

export async function sendCommand(action: string, nodeId: number): Promise<{ status: string }> {
  return fetchJson(`${BASE}/command`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, nodeId }),
  })
}

export async function getNodesStatus(): Promise<NodeStatus> {
  return fetchJson<NodeStatus>(`${BASE}/nodes/status`)
}
