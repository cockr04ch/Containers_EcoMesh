import { ReactNode } from 'react'

export default function MetricsCard({ label, value, color }: { label: string; value: ReactNode; color?: string }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 8, padding: '1rem',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)', flex: '1 1 180px',
      borderLeft: `4px solid ${color || '#00d4aa'}`
    }}>
      <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '0.3rem' }}>{label}</div>
      <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#1a1a2e' }}>{value}</div>
    </div>
  )
}
