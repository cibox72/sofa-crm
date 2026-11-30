import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';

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

  return (
    <BrowserRouter>
      <Layout onLogout={handleLogout} />
    </BrowserRouter>
  );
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
    <div className="login-container">
      <div className="login-box">
        {/* Qui andrà il logo. Per ora usiamo un segnaposto testuale */}
        <img 
          src="/logo.png" 
          alt="Logo Azienda" 
          style={{ maxWidth: '150px', margin: '0 auto 2rem auto', display: 'block' }}
          onError={(e) => { e.target.style.display = 'none'; }}
        />
        <h1>SofaCRM</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Utente</label>
            <input 
              type="text" 
              value={user} 
              onChange={(e) => setUser(e.target.value)} 
              required 
              autoComplete="username"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              value={pass} 
              onChange={(e) => setPass(e.target.value)} 
              required 
              autoComplete="current-password"
            />
          </div>
          {error && <p style={{ color: '#d32f2f', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}
          <button type="submit" style={{ width: '100%' }}>Accedi</button>
        </form>
      </div>
    </div>
  );
}

function Layout({ onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const goHome = () => navigate('/');
  const goBack = () => navigate(-1);
  const goForward = () => navigate(1);

  return (
    <div className="app-container">
      <header className="top-bar">
        <div className="logo">SofaCRM</div>
        <nav className="nav-controls">
          <button className="secondary" onClick={goBack}>Indietro</button>
          <button className="secondary" onClick={goHome}>Home</button>
          <button className="secondary" onClick={goForward}>Avanti</button>
          <button onClick={onLogout}>Esci</button>
        </nav>
      </header>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          {/* Le altre rotte (Clienti, Prodotti, ecc.) verranno aggiunte nei prossimi step */}
        </Routes>
      </main>
    </div>
  );
}

function Dashboard() {
  return (
    <div>
      <h2>Dashboard</h2>
      <p style={{ color: 'var(--text-secondary)' }}>Benvenuto nel gestionale. Seleziona una sezione dal menu.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginTop: '3rem' }}>
        <div style={{ padding: '2rem', border: '1px solid var(--border-color)', textAlign: 'center' }}>
          <h3>Clienti</h3>
          <p>Gestione anagrafica</p>
        </div>
        <div style={{ padding: '2rem', border: '1px solid var(--border-color)', textAlign: 'center' }}>
          <h3>Prodotti</h3>
          <p>Catalogo divani</p>
        </div>
        <div style={{ padding: '2rem', border: '1px solid var(--border-color)', textAlign: 'center' }}>
          <h3>Preventivi</h3>
          <p>Gestione offerte</p>
        </div>
        <div style={{ padding: '2rem', border: '1px solid var(--border-color)', textAlign: 'center' }}>
          <h3>Agenda</h3>
          <p>Appuntamenti</p>
        </div>
      </div>
    </div>
  );
}

export default App;
