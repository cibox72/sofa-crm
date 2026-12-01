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

  const handleLogin = (token) => {
    localStorage.setItem('sofa_token', token);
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
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user, pass })
      });
      const data = await res.json();

      if (res.ok && data.token) {
        onLogin(data.token);
      } else {
        setError(data.error || 'Credenziali non valide');
      }
    } catch (err) {
      setError('Errore di connessione al server');
    } finally {
      setLoading(false);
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
          <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.85rem', background: '#111', color: '#fff', border: '1px solid #111', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.85rem', opacity: loading ? 0.6 : 1 }}>
            {loading ? 'Accesso in corso...' : 'Accedi'}
          </button>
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
  const [loadingBackup, setLoadingBackup] = useState(false);
  const [cronologia, setCronologia] = useState(['dashboard']);
  const [indiceCronologia, setIndiceCronologia] = useState(0);

  const menuItems = [
    { id: 'settings', label: 'Impostazioni' },
    { id: 'agenda', label: 'Agenda' },
    { id: 'clients', label: 'Clienti' },
    { id: 'quotes', label: 'Preventivi' },
    { id: 'contracts', label: 'Contratti' },
    { id: 'products', label: 'Prodotti' },
    { id: 'vetrina', label: 'Vetrina' },
    { id: 'backup', label: 'Backup e ripristino' }
  ];

  const getToken = () => localStorage.getItem('sofa_token');

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': 'Basic ' + getToken()
  });

  const vaiAllaPagina = (paginaId) => {
    if (paginaId === 'vetrina') {
      window.open('/vetrina', '_blank');
      return;
    }
    if (paginaId === 'backup') {
      handleBackup();
      return;
    }
    if (paginaId === currentPage) return;
    const nuovaCronologia = cronologia.slice(0, indiceCronologia + 1);
    nuovaCronologia.push(paginaId);
    setCronologia(nuovaCronologia);
    setIndiceCronologia(nuovaCronologia.length - 1);
    setCurrentPage(paginaId);
  };

  const vaiIndietro = () => {
    if (indiceCronologia > 0) {
      const nuovoIndice = indiceCronologia - 1;
      setIndiceCronologia(nuovoIndice);
      setCurrentPage(cronologia[nuovoIndice]);
    }
  };

  const vaiAvanti = () => {
    if (indiceCronologia < cronologia.length - 1) {
      const nuovoIndice = indiceCronologia + 1;
      setIndiceCronologia(nuovoIndice);
      setCurrentPage(cronologia[nuovoIndice]);
    }
  };

  const vaiHome = () => {
    vaiAllaPagina('dashboard');
  };

  const handleBackup = async () => {
    setLoadingBackup(true);
    setMessaggioBackup('Scaricamento dati in corso...');
    try {
      const res = await fetch(`${API_URL}/api/admin/backup`, {
        headers: authHeaders()
      });
      if (!res.ok) throw new Error('Errore nel backup');
      const data = await res.json();
      const json = JSON.stringify(data, null, 2);
      setBackupData(json);
      setShowBackupModal(true);
      setMessaggioBackup('');
    } catch (err) {
      setMessaggioBackup('Errore nel backup: ' + err.message);
    } finally {
      setLoadingBackup(false);
    }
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
  };

  const handleEseguiRipristino = async () => {
    try {
      const dati = JSON.parse(restoreText);
      const res = await fetch(`${API_URL}/api/admin/restore`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(dati)
      });
      if (!res.ok) throw new Error('Errore nel ripristino');
      setMessaggioBackup('Ripristino completato. Ricarica la pagina.');
      setShowRestoreModal(false);
      setTimeout(() => {
        window.location.reload();
      }, 2500);
    } catch (e) {
      setMessaggioBackup('Errore: ' + e.message);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard vaiAllaPagina={vaiAllaPagina} />;
      case 'settings': return <Settings />;
      case 'agenda': return <Agenda />;
      case 'clients': return <Clients />;
      case 'quotes': return <Quotes />;
      case 'contracts': return <Contracts />;
      case 'products': return <Products />;
      case 'backup': return <BackupRestorePanel onBackup={handleBackup} onRestore={handleRestore} />;
      default: return <Dashboard vaiAllaPagina={vaiAllaPagina} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 2rem', borderBottom: '1px solid #e5e5e5', background: '#fff' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={vaiIndietro}
            disabled={indiceCronologia <= 0}
            style={{
              padding: '0.5rem 1rem',
              background: '#fff',
              color: indiceCronologia <= 0 ? '#ccc' : '#111',
              border: '1px solid #111',
              cursor: indiceCronologia <= 0 ? 'default' : 'pointer',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              opacity: indiceCronologia <= 0 ? 0.4 : 1
            }}
          >
            Indietro
          </button>
          <button
            onClick={vaiHome}
            style={{ padding: '0.5rem 1rem', background: '#fff', color: '#111', border: '1px solid #111', cursor: 'pointer', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}
          >
            Home
          </button>
          <button
            onClick={vaiAvanti}
            disabled={indiceCronologia >= cronologia.length - 1}
            style={{
              padding: '0.5rem 1rem',
              background: '#fff',
              color: indiceCronologia >= cronologia.length - 1 ? '#ccc' : '#111',
              border: '1px solid #111',
              cursor: indiceCronologia >= cronologia.length - 1 ? 'default' : 'pointer',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              opacity: indiceCronologia >= cronologia.length - 1 ? 0.4 : 1
            }}
          >
            Avanti
          </button>
        </div>

        <div style={{ fontFamily: 'serif', fontSize: '1.3rem', fontWeight: '700' }}>SofaCRM</div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={handleBackup}
            disabled={loadingBackup}
            style={{ padding: '0.5rem 1rem', background: '#fff', color: '#111', border: '1px solid #111', cursor: 'pointer', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: loadingBackup ? 0.6 : 1 }}
          >
            {loadingBackup ? '...' : 'Backup'}
          </button>
          <button
            onClick={handleRestore}
            style={{ padding: '0.5rem 1rem', background: '#fff', color: '#111', border: '1px solid #111', cursor: 'pointer', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}
          >
            Ripristino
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
                onClick={() => vaiAllaPagina(item.id)}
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
              I dati sono stati scaricati dal cloud. Copia il testo o scarica il file JSON.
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
              Incolla qui sotto il contenuto del file di backup JSON. I dati nel cloud verranno sostituiti.
            </p>
            <textarea
              value={restoreText}
              onChange={(e) => setRestoreText(e.target.value)}
              placeholder='{"company_settings": [...], "customers": [...], ...}'
              style={{ width: '100%', height: '300px', padding: '1rem', border: '1px solid #e0e0e0', fontFamily: 'monospace', fontSize: '0.8rem', boxSizing: 'border-box', resize: 'vertical' }}
            />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              <button onClick={handleEseguiRipristino} style={{ padding: '0.7rem 1.5rem', background: '#111', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Ripristina dati nel cloud
              </button>
              <button onClick={() => setShowRestoreModal(false)} style={{ padding: '0.7rem 1.5rem', background: '#fff', color: '#111', border: '1px solid #111', cursor: 'pointer', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Annulla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Dashboard({ vaiAllaPagina }) {
  const cards = [
    { id: 'settings', title: 'Impostazioni', desc: 'Dati aziendali' },
    { id: 'agenda', title: 'Agenda', desc: 'Appuntamenti' },
    { id: 'clients', title: 'Clienti', desc: 'Gestione anagrafica' },
    { id: 'quotes', title: 'Preventivi', desc: 'Offerte e contratti' },
    { id: 'contracts', title: 'Contratti', desc: 'Contratti di vendita' },
    { id: 'products', title: 'Prodotti', desc: 'Catalogo divani' },
    { id: 'vetrina', title: 'Vetrina', desc: 'Catalogo pubblico' },
    { id: 'backup', title: 'Backup e ripristino', desc: 'Salvataggio dati' }
  ];

  return (
    <div>
      <h2 style={{ fontFamily: 'serif', marginBottom: '0.5rem' }}>Dashboard</h2>
      <p style={{ color: '#555', marginBottom: '2.5rem' }}>Benvenuto nel gestionale. Seleziona una sezione.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
        {cards.map(card => (
          <div
            key={card.id}
            onClick={() => vaiAllaPagina(card.id)}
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

function Settings() {
  const SettingsPage = React.lazy(() => import('./pages/Settings.jsx'));
  return (
    <React.Suspense fallback={<div style={{padding: '2rem'}}>Caricamento...</div>}>
      <SettingsPage />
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

function Clients() {
  const ClientsPage = React.lazy(() => import('./pages/Clients.jsx'));
  return (
    <React.Suspense fallback={<div style={{padding: '2rem'}}>Caricamento...</div>}>
      <ClientsPage />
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

function Products() {
  const ProductsPage = React.lazy(() => import('./pages/Products.jsx'));
  return (
    <React.Suspense fallback={<div style={{padding: '2rem'}}>Caricamento...</div>}>
      <ProductsPage />
    </React.Suspense>
  );
}

function BackupRestorePanel({ onBackup, onRestore }) {
  return (
    <div>
      <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.5rem' }}>Backup e ripristino</h2>
      <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '2rem' }}>
        Salva i tuoi dati dal cloud in un file JSON o ripristinali da un backup precedente.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', maxWidth: '700px' }}>
        <div style={{ padding: '2rem', border: '1px solid #e5e5e5', textAlign: 'center', cursor: 'pointer', transition: 'all 0.3s ease' }}
          onClick={onBackup}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#111'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e5e5e5'; }}>
          <h3 style={{ fontFamily: 'serif', marginBottom: '0.5rem' }}>Backup</h3>
          <p style={{ color: '#555', fontSize: '0.85rem' }}>Scarica i dati dal cloud</p>
        </div>
        <div style={{ padding: '2rem', border: '1px solid #e5e5e5', textAlign: 'center', cursor: 'pointer', transition: 'all 0.3s ease' }}
          onClick={onRestore}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#111'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e5e5e5'; }}>
          <h3 style={{ fontFamily: 'serif', marginBottom: '0.5rem' }}>Ripristino</h3>
          <p style={{ color: '#555', fontSize: '0.85rem' }}>Carica dati nel cloud</p>
        </div>
      </div>
    </div>
  );
}

export default App;
