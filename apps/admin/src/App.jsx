import React, { useState, useEffect } from 'react';
import Vetrina from './pages/Vetrina.jsx';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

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
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [backupData, setBackupData] = useState('');
  const [restoreText, setRestoreText] = useState('');
  const [messaggioBackup, setMessaggioBackup] = useState('');
  const [backupLoading, setBackupLoading] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'customers', label: 'Clienti' },
    { id: 'products', label: 'Prodotti' },
    { id: 'quotes', label: 'Preventivi' },
    { id: 'contracts', label: 'Contratti' },
    { id: 'agenda', label: 'Agenda' },
    { id: 'settings', label: 'Impostazioni' },
    { id: 'vetrina', label: 'Vetrina' }
  ];

  const handleVetrinaClick = () => {
    window.open('/vetrina', '_blank');
  };

  const handleBackup = () => {
    setBackupLoading(true);
    setMessaggioBackup('');
    setBackupData('');

    fetch(`${API_URL}/api/backup`)
      .then(res => res.json())
      .then(data => {
        setBackupData(JSON.stringify(data, null, 2));
        setBackupLoading(false);
        setShowBackupModal(true);
      })
      .catch(err => {
        setMessaggioBackup('Errore nel backup: ' + err.message);
        setBackupLoading(false);
      });
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([backupData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sofacrm-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessaggioBackup('File di backup scaricato correttamente');
    setTimeout(() => {
      setShowBackupModal(false);
      setMessaggioBackup('');
    }, 2000);
  };

  const handleCopiaBackup = () => {
    navigator.clipboard.writeText(backupData);
    setMessaggioBackup('Backup copiato negli appunti');
    setTimeout(() => setMessaggioBackup(''), 2000);
  };

  const handleRestore = () => {
    setShowRestoreModal(true);
    setRestoreText('');
    setMessaggioBackup('');
  };

  const handleEseguiRipristino = () => {
    if (!restoreText.trim()) {
      setMessaggioBackup('Incolla il contenuto del backup');
      return;
    }

    setRestoreLoading(true);

    try {
      const dati = JSON.parse(restoreText);

      fetch(`${API_URL}/api/restore`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dati)
      })
        .then(res => res.json())
        .then(data => {
          if (data.ok) {
            setMessaggioBackup(`Ripristino completato. Clienti: ${data.contatori?.clienti || 0}, Prodotti: ${data.contatori?.prodotti || 0}, Preventivi: ${data.contatori?.preventivi || 0}, Contratti: ${data.contatori?.contratti || 0}, Agenda: ${data.contatori?.agenda || 0}. La pagina si ricaricera tra 2 secondi.`);
            setShowRestoreModal(false);
            setTimeout(() => {
              window.location.reload();
            }, 2500);
          } else {
            setMessaggioBackup('Errore nel ripristino: ' + (data.error || 'sconosciuto'));
          }
          setRestoreLoading(false);
        })
        .catch(err => {
          setMessaggioBackup('Errore: ' + err.message);
          setRestoreLoading(false);
        });
    } catch (e) {
      setMessaggioBackup('Errore: il formato del backup non e valido');
      setRestoreLoading(false);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard setCurrentPage={setCurrentPage} />;
      case 'customers': return <Customers />;
      case 'products': return <Products />;
      case 'quotes': return <Quotes />;
      case 'contracts': return <Contracts />;
      case 'agenda': return <Agenda />;
      case 'settings': return <Settings />;
      case 'vetrina': return <div style={{padding: '2rem'}}><h2>Vetrina</h2><p>La vetrina pubblica e accessibile all'URL: <a href="/vetrina" target="_blank" style={{color: '#111'}}>/vetrina</a></p></div>;
      default: return <Dashboard setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 2rem', borderBottom: '1px solid #e5e5e5', background: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={() => window.history.back()}
            style={{ padding: '0.5rem 1rem', background: '#fff', color: '#111', border: '1px solid #111', cursor: 'pointer', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}
            title="Indietro"
          >
            Indietro
          </button>
          <button
            onClick={() => setCurrentPage('dashboard')}
            style={{ padding: '0.5rem 1rem', background: '#fff', color: '#111', border: '1px solid #111', cursor: 'pointer', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}
            title="Home"
          >
            Home
          </button>
          <button
            onClick={() => window.history.forward()}
            style={{ padding: '0.5rem 1rem', background: '#fff', color: '#111', border: '1px solid #111', cursor: 'pointer', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}
            title="Avanti"
          >
            Avanti
          </button>
        </div>

        <div style={{ fontFamily: 'serif', fontSize: '1.3rem', fontWeight: '700' }}>SofaCRM</div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={handleBackup}
            disabled={backupLoading}
            style={{ padding: '0.5rem 1rem', background: '#fff', color: backupLoading ? '#999' : '#111', border: '1px solid #111', cursor: backupLoading ? 'not-allowed' : 'pointer', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}
            title="Backup dati dal cloud"
          >
            {backupLoading ? 'Backup...' : 'Backup'}
          </button>
          <button
            onClick={handleRestore}
            disabled={restoreLoading}
            style={{ padding: '0.5rem 1rem', background: '#fff', color: restoreLoading ? '#999' : '#111', border: '1px solid #111', cursor: restoreLoading ? 'not-allowed' : 'pointer', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}
            title="Ripristina dati nel cloud"
          >
            {restoreLoading ? 'Ripristino...' : 'Ripristino'}
          </button>
          <button
            onClick={onLogout}
            style={{ padding: '0.5rem 1rem', background: '#111', color: '#fff', border: '1px solid #111', cursor: 'pointer', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}
          >
            Esci
          </button>
        </div>
      </header>

      {messaggioBackup && (
        <div style={{
          padding: '0.8rem 2rem',
          background: messaggioBackup.includes('completato') || messaggioBackup.includes('scaricato') || messaggioBackup.includes('copiato') ? '#e8f5e9' : '#ffebee',
          color: messaggioBackup.includes('completato') || messaggioBackup.includes('scaricato') || messaggioBackup.includes('copiato') ? '#2e7d32' : '#c62828',
          fontSize: '0.9rem',
          borderBottom: '1px solid #e5e5e5'
        }}>
          {messaggioBackup}
        </div>
      )}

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

      {showBackupModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', padding: '2rem', width: '90%', maxWidth: '600px', maxHeight: '80vh', overflow: 'auto', borderRadius: '4px' }}>
            <h3 style={{ fontFamily: 'serif', marginBottom: '1rem' }}>Backup dei dati (Cloud)</h3>
            <p style={{ fontSize: '0.9rem', color: '#555', marginBottom: '1rem' }}>
              Questo e il backup completo dei dati salvati nel database cloud. Scarica il file JSON e conservalo in un luogo sicuro.
            </p>
            <textarea
              value={backupData}
              readOnly
              style={{ width: '100%', height: '300px', padding: '1rem', border: '1px solid #e0e0e0', fontFamily: 'monospace', fontSize: '0.8rem', boxSizing: 'border-box', resize: 'vertical' }}
            />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              <button onClick={handleDownloadBackup} style={{ padding: '0.7rem 1.5rem', background: '#111', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Scarica file JSON
              </button>
              <button onClick={handleCopiaBackup} style={{ padding: '0.7rem 1.5rem', background: '#fff', color: '#111', border: '1px solid #111', cursor: 'pointer', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Copia testo
              </button>
              <button onClick={() => setShowBackupModal(false)} style={{ padding: '0.7rem 1.5rem', background: '#fff', color: '#111', border: '1px solid #111', cursor: 'pointer', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}

      {showRestoreModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', padding: '2rem', width: '90%', maxWidth: '600px', maxHeight: '80vh', overflow: 'auto', borderRadius: '4px' }}>
            <h3 style={{ fontFamily: 'serif', marginBottom: '1rem' }}>Ripristino dei dati (Cloud)</h3>
            <p style={{ fontSize: '0.9rem', color: '#555', marginBottom: '1rem' }}>
              Incolla qui sotto il contenuto del file di backup JSON. <strong style={{color: '#c62828'}}>Attenzione: i dati attuali nel database verranno sostituiti.</strong>
            </p>
            <textarea
              value={restoreText}
              onChange={(e) => setRestoreText(e.target.value)}
              placeholder='{"dataBackup": "...", "negozio": {...}, "prodotti": [...], ...}'
              style={{ width: '100%', height: '300px', padding: '1rem', border: '1px solid #e0e0e0', fontFamily: 'monospace', fontSize: '0.8rem', boxSizing: 'border-box', resize: 'vertical' }}
            />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              <button onClick={handleEseguiRipristino} disabled={restoreLoading} style={{ padding: '0.7rem 1.5rem', background: restoreLoading ? '#999' : '#111', color: '#fff', border: 'none', cursor: restoreLoading ? 'not-allowed' : 'pointer', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                {restoreLoading ? 'Ripristino in corso...' : 'Ripristina dati'}
              </button>
              <button onClick={() => setShowRestoreModal(false)} disabled={restoreLoading} style={{ padding: '0.7rem 1.5rem', background: '#fff', color: '#111', border: '1px solid #111', cursor: restoreLoading ? 'not-allowed' : 'pointer', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Annulla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Dashboard({ setCurrentPage }) {
  const cards = [
    { id: 'customers', title: 'Clienti', desc: 'Gestione anagrafica' },
    { id: 'products', title: 'Prodotti', desc: 'Catalogo divani' },
    { id: 'quotes', title: 'Preventivi', desc: 'Offerte e contratti' },
    { id: 'contracts', title: 'Contratti', desc: 'Contratti di vendita' },
    { id: 'agenda', title: 'Agenda', desc: 'Appuntamenti' },
    { id: 'settings', title: 'Impostazioni', desc: 'Dati aziendali' }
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

function Customers() {
  const CustomersPage = React.lazy(() => import('./pages/Customers.jsx'));
  return (
    <React.Suspense fallback={<div style={{padding: '2rem'}}>Caricamento...</div>}>
      <CustomersPage />
    </React.Suspense>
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

function Quotes() {
  const QuotesPage = React.lazy(() => import('./pages/Quotes.jsx'));
  return (
    <React.Suspense fallback={<div style={{padding: '2rem'}}>Caricamento...</div>}>
      <QuotesPage />
    </React.Suspense>
  );
}

function Contracts() {
  const ContractsPage = React.lazy(() => import('./pages/Contracts.jsx'));
  return (
    <React.Suspense fallback={<div style={{padding: '2rem'}}>Caricamento...</div>}>
      <ContractsPage />
    </React.Suspense>
  );
}

function Agenda() {
  const AgendaPage = React.lazy(() => import('./pages/Agenda.jsx'));
  return (
    <React.Suspense fallback={<div style={{padding: '2rem'}}>Caricamento...</div>}>
      <AgendaPage />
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
