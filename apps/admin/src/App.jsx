import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation, Link } from 'react-router-dom';
import Customers from './pages/Customers.jsx';
import Products from './pages/Products.jsx';
import Quotes from './pages/Quotes.jsx';
import Agenda from './pages/Agenda.jsx';
import Settings from './pages/Settings.jsx';
import Backup from './pages/Backup.jsx';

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
        <img 
          src="/logo.jpg" 
          alt="Logo Azienda" 
          style={{ maxWidth: '180px', margin: '0 auto 2.5rem auto', display: 'block' }}
          onError={(e) => { e.target.style.display = 'none'; }}
        />
        <h1>SofaCRM</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Utente</label>
            <input type="text" value={user} onChange={(e) => setUser(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} required />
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

  const menuItems = [
    { path: '/', label: 'Dashboard' },
    { path: '/customers', label: 'Clienti' },
    { path: '/products', label: 'Prodotti' },
    { path: '/quotes', label: 'Preventivi' },
    { path: '/agenda', label: 'Agenda' },
    { path: '/settings', label: 'Impostazioni' },
    { path: '/backup', label: 'Backup' }
  ];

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
      
      <div style={{ display: 'flex', flex: 1 }}>
        <aside style={{ width: '250px', borderRight: '1px solid var(--border-color)', padding: '2rem 1rem', minHeight: 'calc(100vh - 80px)', background: 'var(--bg-secondary)' }}>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {menuItems.map(item => (
              <Link 
                key={item.path} 
                to={item.path}
                style={{
                  textDecoration: 'none',
                  color: location.pathname === item.path ? '#ffffff' : 'var(--text-primary)',
                  backgroundColor: location.pathname === item.path ? '#111111' : 'transparent',
                  padding: '0.85rem 1rem',
                  fontSize: '0.9rem',
                  fontWeight: location.pathname === item.path ? '500' : '400',
                  transition: 'all 0.2s ease',
                  borderLeft: location.pathname === item.path ? '3px solid #111' : '3px solid transparent'
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/products" element={<Products />} />
            <Route path="/quotes" element={<Quotes />} />
            <Route path="/agenda" element={<Agenda />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/backup" element={<Backup />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();

  const cards = [
    { path: '/customers', title: 'Clienti', desc: 'Gestione anagrafica' },
    { path: '/products', title: 'Prodotti', desc: 'Catalogo divani' },
    { path: '/quotes', title: 'Preventivi', desc: 'Offerte e contratti' },
    { path: '/agenda', title: 'Agenda', desc: 'Appuntamenti' },
    { path: '/settings', title: 'Impostazioni', desc: 'Dati aziendali' },
    { path: '/backup', title: 'Backup', desc: 'Salvataggio dati' }
  ];

  return (
    <div>
      <h2>Dashboard</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '3rem' }}>Benvenuto nel gestionale. Seleziona una sezione.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
        {cards.map(card => (
          <div 
            key={card.path}
            onClick={() => navigate(card.path)}
            style={{ 
              padding: '2rem', 
              border: '1px solid var(--border-color)', 
              textAlign: 'center', 
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#111111'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <h3 style={{ marginBottom: '0.5rem' }}>{card.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
