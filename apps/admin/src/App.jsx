import React, { useState, useEffect } from 'react';
import Settings from './pages/Settings.jsx';
import Clients from './pages/Clients.jsx';
import Products from './pages/Products.jsx';
import Vetrina from './pages/Vetrina.jsx';
import Quotes from './pages/Quotes.jsx';
import Contracts from './pages/Contracts.jsx';
import Agenda from './pages/Agenda.jsx';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function App() {
  const [autenticato, setAutenticato] = useState(() => {
    return localStorage.getItem('sofacrm_auth') === 'true';
  });
  const [utente, setUtente] = useState('');
  const [password, setPassword] = useState('');
  const [erroreLogin, setErroreLogin] = useState('');
  const [negozio, setNegozio] = useState({});
  const [cronologia, setCronologia] = useState(['dashboard']);
  const [indiceCronologia, setIndiceCronologia] = useState(0);
  const [backupInCorso, setBackupInCorso] = useState(false);

  const isVetrinaPubblica = window.location.pathname === '/vetrina';
  const paginaCorrente = cronologia[indiceCronologia] || 'dashboard';

  useEffect(() => {
    fetch(`${API_URL}/api/negozio`)
      .then(r => r.json())
      .then(data => setNegozio(data || {}))
      .catch(() => {});
  }, []);

  const navigaVerso = (pagina) => {
    if (pagina === paginaCorrente) return;
    const nuovaCronologia = cronologia.slice(0, indiceCronologia + 1);
    nuovaCronologia.push(pagina);
    setCronologia(nuovaCronologia);
    setIndiceCronologia(nuovaCronologia.length - 1);
  };

  const vaiIndietro = () => {
    if (indiceCronologia > 0) {
      setIndiceCronologia(indiceCronologia - 1);
    }
  };

  const vaiAvanti = () => {
    if (indiceCronologia < cronologia.length - 1) {
      setIndiceCronologia(indiceCronologia + 1);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (utente.trim() === 'admin' && password === 'AcquA') {
      localStorage.setItem('sofacrm_auth', 'true');
      setAutenticato(true);
      setErroreLogin('');
    } else {
      setErroreLogin('Credenziali non valide');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('sofacrm_auth');
    setAutenticato(false);
    setUtente('');
    setPassword('');
    setCronologia(['dashboard']);
    setIndiceCronologia(0);
  };

  const handleBackup = async () => {
    try {
      setBackupInCorso(true);
      const res = await fetch(`${API_URL}/api/backup`);
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dataOggi = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `sofa-crm-backup-${dataOggi}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Errore durante il backup: ' + err.message);
    } finally {
      setBackupInCorso(false);
    }
  };

  const handleRipristino = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!window.confirm('Ripristinare questo backup? I dati attuali verranno sovrascritti.')) {
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        setBackupInCorso(true);
        const json = JSON.parse(ev.target.result);
        const res = await fetch(`${API_URL}/api/restore`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(json)
        });
        const data = await res.json();
        if (data.ok) {
          alert('Ripristino completato con successo!');
          window.location.reload();
        } else {
          alert('Errore nel ripristino: ' + (data.error || 'Formato non valido'));
        }
      } catch (err) {
        alert('File backup non valido: ' + err.message);
      } finally {
        setBackupInCorso(false);
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  if (isVetrinaPubblica) {
    return <Vetrina />;
  }

  if (!autenticato) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#fafafa',
        fontFamily: "'Helvetica Neue', Arial, sans-serif",
        padding: '1rem'
      }}>
        <div style={{
          width: '100%',
          maxWidth: '400px',
          background: '#fff',
          padding: '2.5rem',
          border: '1px solid #e0e0e0',
          borderRadius: '4px'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            {negozio.logo && (
              <img
                src={negozio.logo}
                alt="Logo"
                style={{ maxWidth: '140px', maxHeight: '70px', objectFit: 'contain', marginBottom: '1rem' }}
              />
            )}
            <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '1.6rem', fontWeight: 'normal', margin: '0 0 0.3rem 0', color: '#111' }}>
              {negozio.nome_azienda || 'Piero Di Simone Salotti'}
            </h1>
            <p style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#777', margin: 0 }}>
              Accesso Riservato SofaCRM
            </p>
          </div>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555', marginBottom: '0.4rem' }}>
                Utente
              </label>
              <input
                type="text"
                value={utente}
                onChange={(e) => setUtente(e.target.value)}
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.95rem', boxSizing: 'border-box' }}
                autoFocus
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555', marginBottom: '0.4rem' }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.95rem', boxSizing: 'border-box' }}
              />
            </div>

            {erroreLogin && (
              <div style={{ padding: '0.7rem', background: '#ffebee', color: '#c62828', fontSize: '0.85rem', borderRadius: '4px', marginBottom: '1rem', textAlign: 'center' }}>
                {erroreLogin}
              </div>
            )}

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '0.85rem',
                background: '#111',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                fontSize: '0.8rem',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                cursor: 'pointer'
              }}
            >
              Accedi
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navButtonStyle = (disabled = false) => ({
    padding: '0.45rem 0.9rem',
    background: '#fff',
    color: disabled ? '#bbb' : '#111',
    border: `1px solid ${disabled ? '#e0e0e0' : '#111'}`,
    borderRadius: '3px',
    fontSize: '0.72rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    cursor: disabled ? 'not-allowed' : 'pointer'
  });

  const menuItems = [
    { id: 'settings', label: 'Impostazioni' },
    { id: 'agenda', label: 'Agenda' },
    { id: 'clients', label: 'Clienti' },
    { id: 'quotes', label: 'Preventivi' },
    { id: 'contracts', label: 'Contratti' },
    { id: 'products', label: 'Prodotti' },
    { id: 'vetrina', label: 'Vetrina' }
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#fff', color: '#111', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}>
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.9rem 1.5rem',
        borderBottom: '1px solid #e5e5e5',
        background: '#fafafa',
        flexWrap: 'wrap',
        gap: '0.8rem'
      }}>
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <button onClick={vaiIndietro} disabled={indiceCronologia === 0} style={navButtonStyle(indiceCronologia === 0)}>
            Indietro
          </button>
          <button onClick={() => navigaVerso('dashboard')} style={navButtonStyle(false)}>
            Home
          </button>
          <button onClick={vaiAvanti} disabled={indiceCronologia >= cronologia.length - 1} style={navButtonStyle(indiceCronologia >= cronologia.length - 1)}>
            Avanti
          </button>
        </div>

        <div
          onClick={() => navigaVerso('dashboard')}
          style={{ fontFamily: 'Georgia, serif', fontSize: '1.35rem', cursor: 'pointer', letterSpacing: '0.03em' }}
        >
          SofaCRM
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
          <button onClick={handleBackup} disabled={backupInCorso} style={navButtonStyle(backupInCorso)}>
            {backupInCorso ? 'Attendere...' : 'Backup'}
          </button>
          <label style={{ ...navButtonStyle(backupInCorso), display: 'inline-block', margin: 0 }}>
            Ripristino
            <input type="file" accept=".json" onChange={handleRipristino} style={{ display: 'none' }} />
          </label>
          <button
            onClick={handleLogout}
            style={{
              padding: '0.45rem 0.9rem',
              background: '#111',
              color: '#fff',
              border: '1px solid #111',
              borderRadius: '3px',
              fontSize: '0.72rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              cursor: 'pointer'
            }}
          >
            Esci
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)' }}>
        <aside style={{
          width: '210px',
          borderRight: '1px solid #e5e5e5',
          padding: '1.5rem 0',
          background: '#fff',
          flexShrink: 0
        }}>
          {menuItems.map(item => {
            const attivo = paginaCorrente === item.id;
            return (
              <div
                key={item.id}
                onClick={() => navigaVerso(item.id)}
                style={{
                  padding: '0.85rem 1.5rem',
                  background: attivo ? '#111' : 'transparent',
                  color: attivo ? '#fff' : '#111',
                  fontSize: '0.78rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.09em',
                  cursor: 'pointer',
                  fontWeight: attivo ? '600' : '400',
                  borderBottom: '1px solid #f5f5f5'
                }}
              >
                {item.label}
              </div>
            );
          })}
        </aside>

        <main style={{ flex: 1, padding: '2rem', maxWidth: '1200px' }}>
          {paginaCorrente === 'dashboard' && (
            <div>
              <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '2rem', fontWeight: 'normal', marginBottom: '0.4rem' }}>
                {negozio.nome_azienda || 'Piero Di Simone Salotti'}
              </h1>
              <p style={{ color: '#666', fontSize: '0.95rem', marginBottom: '2.5rem' }}>
                Seleziona una sezione dal menu per gestire clienti, preventivi, contratti, catalogo prodotti e agenda.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.2rem' }}>
                {menuItems.map(item => (
                  <div
                    key={item.id}
                    onClick={() => navigaVerso(item.id)}
                    style={{
                      padding: '1.5rem',
                      border: '1px solid #e0e0e0',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      background: '#fafafa'
                    }}
                  >
                    <div style={{ fontFamily: 'Georgia, serif', fontSize: '1.2rem', marginBottom: '0.4rem' }}>
                      {item.label}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Apri sezione
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {paginaCorrente === 'settings' && <Settings />}
          {paginaCorrente === 'agenda' && <Agenda />}
          {paginaCorrente === 'clients' && <Clients />}
          {paginaCorrente === 'quotes' && <Quotes />}
          {paginaCorrente === 'contracts' && <Contracts />}
          {paginaCorrente === 'products' && <Products />}
          {paginaCorrente === 'vetrina' && <Vetrina />}
        </main>
      </div>
    </div>
  );
}

export default App;
