import React, { useState, useEffect } from 'react';
import Vetrina from './pages/Vetrina.jsx';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [showVetrina, setShowVetrina] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('sofa_token');
    if (token) setIsAuthenticated(true);

    if (window.location.pathname.includes('vetrina')) {
      setShowVetrina(true);
    }
  }, []);

  if (showVetrina) {
    return <Vetrina />;
  }

  const handleLogin = () => {
    localStorage.setItem('sofa_token', 'authenticated');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('sofa_token');
    setIsAuthenticated(false);
    setCurrentPage('dashboard');
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return <Layout currentPage={currentPage} setCurrentPage={setCurrentPage} onLogout={handleLogout} />;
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
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f8f8f8', padding: '1rem' }}>
      <div style={{ background: '#fff', padding: '3rem', width: '100%', maxWidth: '420px', border: '1px solid #e5e5e5', textAlign: 'center' }}>
        <img
          src="/logo.jpg"
          alt="Logo"
          style={{ maxWidth: '180px', maxHeight: '120px', objectFit: 'contain', margin: '0 auto 2rem auto', display: 'block' }}
          onError={(e) => { e.target.style.display = 'none'; }}
        />
        <h1 style={{ fontFamily: 'serif', fontSize: '2rem', marginBottom: '2rem' }}>SofaCRM</h1>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem', color: '#555' }}>Utente</label>
            <input type="text" value={user} onChange={(e) => setUser(e.target.value)} required style={{ width: '100%', padding: '0.75rem', border: '1px solid #e5e5e5', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
            <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem', color: '#555' }}>Password</label>
            <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} required style={{ width: '100%', padding: '0.75rem', border: '1px solid #e5e5e5', boxSizing: 'border-box' }} />
          </div>
          {error && <p style={{ color: '#d32f2f', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}
          <button type="submit" style={{ width: '100%', padding: '0.85rem', background: '#111', color: '#fff', border: '1px solid #111', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.85rem' }}>Accedi</button>
        </form>
      </div>
    </div>
  );
}

function Layout({ currentPage, setCurrentPage, onLogout }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'customers', label: 'Clienti' },
    { id: 'products', label: 'Prodotti' },
    { id: 'quotes', label: 'Preventivi' },
    { id: 'agenda', label: 'Agenda' },
    { id: 'settings', label: 'Impostazioni' },
    { id: 'backup', label: 'Backup' },
    { id: 'vetrina', label: 'Vetrina' }
  ];

  const handleVetrinaClick = () => {
    window.open('/vetrina', '_blank');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard setCurrentPage={setCurrentPage} />;
      case 'customers': return <div style={{padding: '2rem'}}><h2>Clienti</h2><p>Pagina in costruzione</p></div>;
      case 'products': return <Products />;
      case 'quotes': return <div style={{padding: '2rem'}}><h2>Preventivi</h2><p>Pagina in costruzione</p></div>;
      case 'agenda': return <div style={{padding: '2rem'}}><h2>Agenda</h2><p>Pagina in costruzione</p></div>;
      case 'settings': return <Settings />;
      case 'backup': return <div style={{padding: '2rem'}}><h2>Backup</h2><p>Pagina in costruzione</p></div>;
      case 'vetrina': return <div style={{padding: '2rem'}}><h2>Vetrina</h2><p>La vetrina pubblica è accessibile all'URL: <a href="/vetrina" target="_blank" style={{color: '#111'}}>/vetrina</a></p></div>;
      default: return <Dashboard setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', borderBottom: '1px solid #e5e5e5', background: '#fff' }}>
        <div style={{ fontFamily: 'serif', fontSize: '1.3rem', fontWeight: '700' }}>SofaCRM</div>
        <button onClick={onLogout} style={{ padding: '0.5rem 1rem', background: '#111', color: '#fff', border: '1px solid #111', cursor: 'pointer', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Esci</button>
      </header>
      <div style={{ display: 'flex', flex: 1 }}>
        <aside style={{ width: '220px', borderRight: '1px solid #e5e5e5', padding: '1.5rem 1rem', background: '#f8f8f8' }}>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {menuItems.map(item => (
              <button
                key={item.id}
                onClick={() => item.id === 'vetrina' ? handleVetrinaClick() : setCurrentPage(item.id)}
                style={{
                  color: currentPage === item.id ? '#fff' : '#111',
                  backgroundColor: currentPage === item.id ? '#111' : 'transparent',
                  padding: '0.7rem 1rem',
                  fontSize: '0.85rem',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s ease'
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>
        <main style={{ flex: 1, padding: '2rem', overflowX: 'auto' }}>
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

function Dashboard({ setCurrentPage }) {
  const cards = [
    { id: 'customers', title: 'Clienti', desc: 'Gestione anagrafica' },
    { id: 'products', title: 'Prodotti', desc: 'Catalogo divani' },
    { id: 'quotes', title: 'Preventivi', desc: 'Offerte e contratti' },
    { id: 'agenda', title: 'Agenda', desc: 'Appuntamenti' },
    { id: 'settings', title: 'Impostazioni', desc: 'Dati aziendali' },
    { id: 'backup', title: 'Backup', desc: 'Salvataggio dati' }
  ];

  return (
    <div>
      <h2 style={{ fontFamily: 'serif', marginBottom: '0.5rem' }}>Dashboard</h2>
      <p style={{ color: '#555', marginBottom: '2.5rem' }}>Benvenuto nel gestionale. Seleziona una sezione.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
        {cards.map(card => (
          <div
            key={card.id}
            onClick={() => setCurrentPage(card.id)}
            style={{ padding: '2rem', border: '1px solid #e5e5e5', textAlign: 'center', cursor: 'pointer', transition: 'all 0.3s ease', background: '#fff' }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#111'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e5e5e5'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <h3 style={{ fontFamily: 'serif', marginBottom: '0.5rem' }}>{card.title}</h3>
            <p style={{ color: '#555', fontSize: '0.85rem' }}>{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Products() {
  const ProductsPage = React.lazy(() => import('./pages/Products.jsx'));
  return (
    <React.Suspense fallback={<div style={{padding: '2rem'}}>Caricamento...</div>}>
      <ProductsPage />
    </React.Suspense>
  );
}

function Settings() {
  const SettingsPage = React.lazy(() => import('./pages/Settings.jsx'));
  return (
    <React.Suspense fallback={<div style={{padding: '2rem'}}>Caricamento...</div>}>
      <SettingsPage />
    </React.Suspense>
  );
}

export default App;
