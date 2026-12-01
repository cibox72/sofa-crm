import React, { useState, useEffect } from 'react';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('sofa_token');
    if (token) setIsAuthenticated(true);
  }, []);

  const handleLogin = () => {
    localStorage.setItem('sofa_token', 'authenticated');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('sofa_token');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return <Dashboard onLogout={handleLogout} />;
}

function Login({ onLogin }) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (user === 'admin' && pass === 'AcquA') {
      onLogin();
    } else {
      setError('Credenziali non valide');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f8f8f8' }}>
      <div style={{ background: '#fff', padding: '3rem', width: '100%', maxWidth: '400px', border: '1px solid #e5e5e5', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'serif', marginBottom: '2rem' }}>SofaCRM</h1>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem', color: '#555' }}>Utente</label>
            <input type="text" value={user} onChange={(e) => setUser(e.target.value)} required style={{ width: '100%', padding: '0.75rem', border: '1px solid #e5e5e5', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem', color: '#555' }}>Password</label>
            <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} required style={{ width: '100%', padding: '0.75rem', border: '1px solid #e5e5e5', boxSizing: 'border-box' }} />
          </div>
          {error && <p style={{ color: '#d32f2f', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}
          <button type="submit" style={{ width: '100%', padding: '0.75rem', background: '#111', color: '#fff', border: 'none', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.85rem' }}>Accedi</button>
        </form>
      </div>
    </div>
  );
}

function Dashboard({ onLogout }) {
  return (
    <div>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem', borderBottom: '1px solid #e5e5e5' }}>
        <div style={{ fontFamily: 'serif', fontSize: '1.5rem', fontWeight: '700' }}>SofaCRM</div>
        <button onClick={onLogout} style={{ padding: '0.75rem 1.5rem', background: '#111', color: '#fff', border: 'none', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.85rem' }}>Esci</button>
      </header>
      <main style={{ padding: '2rem' }}>
        <h2 style={{ fontFamily: 'serif' }}>Dashboard</h2>
        <p style={{ color: '#555', marginTop: '1rem' }}>Login riuscito! Il gestionale è funzionante.</p>
      </main>
    </div>
  );
}

export default App;
