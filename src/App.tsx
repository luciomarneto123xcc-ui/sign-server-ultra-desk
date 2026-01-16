import { useState, useEffect } from 'react'
import './App.css'

declare global {
  interface Window {
    electronAPI: {
      getSources: () => Promise<any[]>
      getDeviceId: () => Promise<string>
      onMainMessage: (callback: (message: string) => void) => void
    }
  }
}

function App() {
  const [deviceId, setDeviceId] = useState<string>('--- --- ---')
  const [remoteId, setRemoteId] = useState<string>('')
  const [status, setStatus] = useState<'offline' | 'online' | 'connecting'>('online')

  useEffect(() => {
    // Fetch device ID on mount
    window.electronAPI.getDeviceId().then(id => {
      // Format ID for display: XXX XXX XXX
      const formatted = id.match(/.{1,3}/g)?.join(' ') || id
      setDeviceId(formatted)
    })

    window.electronAPI.onMainMessage((msg) => {
      console.log('Message from main:', msg)
    })
  }, [])

  const handleConnect = () => {
    if (!remoteId) return
    setStatus('connecting')
    console.log('Connecting to:', remoteId)
    // WeRTC logic will be triggered here
  }

  return (
    <div className="app-container">
      <div className="titlebar">UltraDesk - Secure Remote Access</div>

      <div className="container">
        <aside className="sidebar">
          <div className="status-indicator">
            <div className={`status-dot ${status}`}></div>
            <span>{status.charAt(0).toUpperCase() + status.slice(1)}</span>
          </div>
          <nav style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ color: '#fff', fontWeight: 600 }}>Dashboard</div>
            <div style={{ color: 'var(--text-dim)' }}>Recent Sessions</div>
            <div style={{ color: 'var(--text-dim)' }}>Settings</div>
          </nav>
        </aside>

        <main className="main-content">
          <header>
            <h1>Welcome to UltraDesk</h1>
            <p>Secure, low-latency remote control for professionals.</p>
          </header>

          <section className="card id-display">
            <span className="id-label">This Device ID</span>
            <div className="id-value">{deviceId}</div>
            <p style={{ fontSize: '13px', marginTop: '5px' }}>Share this ID with the person you want to allow access to.</p>
          </section>

          <section className="card remote-box">
            <span className="id-label">Remote Desk</span>
            <p style={{ marginBottom: '10px' }}>Enter the ID of the computer you want to control.</p>
            <div className="input-group">
              <input
                type="text"
                placeholder="000 000 000"
                value={remoteId}
                onChange={(e) => setRemoteId(e.target.value)}
              />
              <button onClick={handleConnect}>Connect</button>
            </div>
          </section>

          <footer style={{ marginTop: 'auto', color: 'var(--text-dim)', fontSize: '12px' }}>
            v1.0.0 • Secured with DTLS/SRTP Encryption
          </footer>
        </main>
      </div>
    </div>
  )
}

export default App
