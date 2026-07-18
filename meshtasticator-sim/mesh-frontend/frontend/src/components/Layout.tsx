import { NavLink } from 'react-router-dom'
import { ReactNode } from 'react'

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/nodes', label: 'Nodes' },
  { to: '/routes', label: 'Routes' },
  { to: '/messages', label: 'Messages' },
]

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', margin: 0, fontFamily: 'system-ui, sans-serif' }}>
      <nav style={{
        width: 200, background: '#1a1a2e', color: '#eee',
        padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem'
      }}>
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem' }}>Mesh Dashboard</h2>
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            style={({ isActive }) => ({
              color: isActive ? '#00d4aa' : '#aaa',
              textDecoration: 'none', padding: '0.4rem 0.6rem',
              borderRadius: 6, background: isActive ? '#16213e' : 'transparent',
            })}
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
      <main style={{ flex: 1, padding: '1.5rem', background: '#f5f5f5', overflow: 'auto' }}>
        {children}
      </main>
    </div>
  )
}
