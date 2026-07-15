import type { SimResult, SimConfig } from './types'

const BASE = import.meta.env.VITE_API_URL || ''

export async function fetchScenarios(): Promise<Record<string, any>> {
  const res = await fetch(`${BASE}/api/scenarios`)
  if (!res.ok) throw new Error('Failed to fetch scenarios')
  return res.json()
}

export async function runSimulation(config: Partial<SimConfig>): Promise<SimResult> {
  const res = await fetch(`${BASE}/api/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err)
  }
  return res.json()
}
