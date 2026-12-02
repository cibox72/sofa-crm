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
  const isVetrinaPubblica = window.location.pathname.startsWith('/vetrina');

  const [autenticato, setAutenticato] = useState(() => {
    return localStorage.getItem('sofacrm_auth') === 'true';
  });
  const [utenteInput, setUtenteInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [erroreLogin, setErroreLogin] = useState('');

  const [sezione, setSezione] = useState('dashboard');
  const [cronologia, setCronologia] = useState(['dashboard']);
  const [indiceCronologia, setIndiceCronologia] = useState(0);

  const [negozio, setNegozio] = useState({});
  const [stats, setStats] = useState({ clienti: 0, prodotti: 0, preventivi: 0, contratti: 0, agenda: 0 });
  const [messaggioGlobal, setMessaggioGlobal] = useState('');

  useEffect(() => {
    fetch(`${API_URL}/api/negozio`)
      .then(r => r.json())
      .then(data => setNegozio(data || {}))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (autenticato && !isVetrinaPubblica) {
      caricaStatistiche();
    }
  }, [autenticato, sezione, isVetrinaPubblica]);

  const caricaStatistiche = () => {
    Promise.all([
      fetch(`${API_URL}/api/clienti`).then(r => r.json()).catch(() => []),
      fetch(`${API_URL}/api/prodotti`).then(r => r.json()).catch(() => []),
      fetch(`${API_URL}/api/preventivi`).then(r => r.json()).catch(() => []),
      fetch(`${API_URL}/api/contratti`).then(r => r.json()).catch(() => []),
      fetch(`${API_URL}/api/agenda`).then(r => r.json()).catch(() => [])
    ]).then(([cli, prod, prev, contr, age]) => {
      setStats({
        clienti: Array.isArray(cli) ? cli.length : 0,
        prodotti: Array.isArray(prod) ? prod.length : 0,
        preventivi: Array.isArray(prev) ? prev.length : 0,
        contratti: Array.isArray(contr) ? contr.length : 0,
        agenda: Array.isArray(age) ? age.length : 0
      });
    });
  };

  if (isVetrinaPubblica) {
    return <Vetrina />;
  }

  const handleLogin = (e) => {
    e.preventDefault();
    const user = utenteInput.trim().toLowerCase();
    const pass = passwordInput.trim();
    if (user === 'admin' && (pass === 'AcquA' || pass.toLowerCase() === 'acqua')) {
      localStorage.setItem('sofacrm_auth', 'true');
      setAutenticato(true);
      setErroreLogin('');
    } else {
      setErroreLogin('Utente o password non validi');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('sofacrm_auth');
    setAutenticato(false);
    setUtenteInput('');
    setPasswordInput('');
  };

  const navigaA = (nuovaSezione) => {
    if (nuovaSezione === sezione) return;
    const nuovaCronologia = cronologia.slice(0, indiceCronologia + 1);
    nuovaCronologia.push(nuovaSezione);
    setCronologia(nuovaCronologia);
    setIndiceCronologia(nuovaCronologia.length - 1);
    setSezione(nuovaSezione);
  };

  const handleIndietro = () => {
    if (indiceCronologia > 0) {
      const nuovoIndice = indiceCronologia - 1;
      setIndiceCronologia(nuovoIndice);
      setSezione(cronologia[nuovoIndice]);
    }
  };

  const handleAvanti = () => {
    if (indiceCronologia < cronologia.length - 1) {
      const nuovoIndice = indiceCronologia + 1;
      setIndiceCronologia(nuovoIndice);
      setSezione(cronologia[nuovoIndice]);
    }
  };

  const handleBackup = () => {
    setMessaggioGlobal('Preparazione backup...');
    fetch(`${API_URL}/api/backup`)
      .then(r => r.json())
      .then(data => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const oggi = new Date().toISOString().split('T')[0];
        a.href = url;
        a.download = `sofa-crm-backup-${oggi}.json`;
        a.click();
        URL.revokeObjectURL(url);
        setMessaggioGlobal('Backup scaricato');
        setTimeout(() => setMessaggioGlobal(''), 2500);
      })
      .catch(err => {
        setMessaggioGlobal('Errore backup: ' + err.message);
        setTimeout(() => setMessaggioGlobal(''), 3000);
      });
  };

  const handleRipristino = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!window.confirm('Ripristinare i dati dal file selezionato? I dati attuali verranno sovrascritti.')) {
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target.result);
        setMessaggioGlobal('Ripristino in corso...');
        fetch(`${API_URL}/api/restore`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(json)
        })
          .then(r => r.json())
          .then(res => {
            if (res.ok) {
              setMessaggioGlobal('Ripristino completato');
              caricaStatistiche();
              setTimeout(() => window.location.reload(), 1200);
            } else {
              setMessaggioGlobal('Errore ripristino: ' + (res.error || 'File non valido'));
            }
          })
          .catch(err => setMessaggioGlobal('Errore: ' + err.message));
      } catch (err) {
        setMessaggioGlobal('File JSON non valido');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (!autenticato) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f8f8f8',
        fontFamily: 'Helvetica, Arial, sans-serif',
        padding: '1rem'
      }}>
        <div style={{
          width: '100%',
          maxWidth: '400px',
          background: '#fff',
          padding: '2.5rem',
          border: '1px solid #e0e0e0',
          borderRadius: '4px',
          textAlign: 'center'
        }}>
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
          <p style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#888', marginBottom: '2rem' }}>
            Area Gestionale
          </p>

          <form onSubmit={handleLogin} style={{ textAlign: 'left' }}>
            <div style={{ marginBottom: '1.2rem' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555', marginBottom: '0.4rem' }}>
                Utente
              </label>
              <input
                type="text"
                value={utenteInput}
                onChange={(e) => setUtenteInput(e.target.value)}
                autoComplete="username"
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '0.95rem', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555', marginBottom: '0.4rem' }}>
                Password
              </label>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                autoComplete="current-password"
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '0.95rem', boxSizing: 'border-box' }}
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

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #eee' }}>
            <a
              href="/vetrina"
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: '0.8rem', color: '#666', textDecoration: 'underline' }}
            >
              Apri Vetrina Pubblica
            </a>
          </div>
        </div>
      </div>
    );
  }

  const navBtnStyle = (attivo) => ({
    padding: '0.55rem 1rem',
    background: attivo ? '#111' : 'transparent',
    color: attivo ? '#fff' : '#111',
    border: attivo ? '1px solid #111' : '1px solid transparent',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em'
  });

  const utilBtnStyle = {
    padding: '0.4rem 0.75rem',
    background: '#fff',
    color: '#111',
    border: '1px solid #ccc',
    borderRadius: '3px',
    cursor: 'pointer',
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.06em'
  };

  return (
    <div style={{ minHeight: '100vh', background: '#fff', color: '#111', fontFamily: 'Helvetica, Arial, sans-serif' }}>
      <header style={{ borderBottom: '1px solid #e0e0e0', padding: '1rem 2rem', background: '#fafafa' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {negozio.logo && (
              <img src={negozio.logo} alt="Logo" style={{ height: '42px', objectFit: 'contain' }} />
            )}
            <div>
              <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '1.3rem', fontWeight: 'normal', margin: 0 }}>
                {negozio.nome_azienda || 'Piero Di Simone Salotti'}
              </h1>
              <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#888' }}>
                SofaCRM Cloud
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button onClick={handleIndietro} disabled={indiceCronologia === 0} style={{ ...utilBtnStyle, opacity: indiceCronologia === 0 ? 0.4 : 1 }}>
              Indietro
            </button>
            <button onClick={() => navigaA('dashboard')} style={utilBtnStyle}>
              Home
            </button>
            <button onClick={handleAvanti} disabled={indiceCronologia >= cronologia.length - 1} style={{ ...utilBtnStyle, opacity: indiceCronologia >= cronologia.length - 1 ? 0.4 : 1 }}>
              Avanti
            </button>
            <span style={{ width: '1px', height: '18px', background: '#ddd', margin: '0 0.3rem' }} />
            <button onClick={handleBackup} style={utilBtnStyle}>
              Backup
            </button>
            <label style={{ ...utilBtnStyle, display: 'inline-block' }}>
              Ripristino
              <input type="file" accept=".json" onChange={handleRipristino} style={{ display: 'none' }} />
            </label>
            <button onClick={handleLogout} style={{ ...utilBtnStyle, background: '#111', color: '#fff', borderColor: '#111' }}>
              Esci
            </button>
          </div>
        </div>
      </header>

      <nav style={{ borderBottom: '1px solid #eee', padding: '0.7rem 2rem', background: '#fff' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <button onClick={() => navigaA('dashboard')} style={navBtnStyle(sezione === 'dashboard')}>Home</button>
          <button onClick={() => navigaA('clienti')} style={navBtnStyle(sezione === 'clienti')}>Clienti</button>
          <button onClick={() => navigaA('prodotti')} style={navBtnStyle(sezione === 'prodotti')}>Prodotti</button>
          <button onClick={() => navigaA('preventivi')} style={navBtnStyle(sezione === 'preventivi')}>Preventivi</button>
          <button onClick={() => navigaA('contratti')} style={navBtnStyle(sezione === 'contratti')}>Contratti</button>
          <button onClick={() => navigaA('agenda')} style={navBtnStyle(sezione === 'agenda')}>Agenda</button>
          <button onClick={() => navigaA('impostazioni')} style={navBtnStyle(sezione === 'impostazioni')}>Impostazioni</button>
          <a
            href="/vetrina"
            target="_blank"
            rel="noreferrer"
            style={{ marginLeft: 'auto', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#111', textDecoration: 'underline' }}
          >
            Vetrina Pubblica
          </a>
        </div>
      </nav>

      {messaggioGlobal && (
        <div style={{ background: '#111', color: '#fff', textAlign: 'center', padding: '0.5rem', fontSize: '0.85rem' }}>
          {messaggioGlobal}
        </div>
      )}

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
        {sezione === 'dashboard' && (
          <div>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '1.8rem', fontWeight: 'normal', marginBottom: '0.4rem' }}>
              Panoramica Gestionale
            </h2>
            <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '2rem' }}>
              Seleziona una sezione per gestire archivi, preventivi, contratti e appuntamenti.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.2rem' }}>
              {[
                { id: 'clienti', titolo: 'Clienti', valore: stats.clienti, desc: 'Anagrafica privati e aziende' },
                { id: 'prodotti', titolo: 'Prodotti', valore: stats.prodotti, desc: 'Catalogo modelli e vetrina' },
                { id: 'preventivi', titolo: 'Preventivi', valore: stats.preventivi, desc: 'Offerte e acconti' },
                { id: 'contratti', titolo: 'Contratti', valore: stats.contratti, desc: 'Ordini e consegne' },
                { id: 'agenda', titolo: 'Agenda', valore: stats.agenda, desc: 'Appuntamenti giornalieri' }
              ].map(card => (
                <div
                  key={card.id}
                  onClick={() => navigaA(card.id)}
                  style={{
                    padding: '1.5rem',
                    border: '1px solid #e0e0e0',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    background: '#fafafa'
                  }}
                >
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#888', marginBottom: '0.5rem' }}>
                    {card.titolo}
                  </div>
                  <div style={{ fontFamily: 'Georgia, serif', fontSize: '2.2rem', marginBottom: '0.4rem' }}>
                    {card.valore}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#666' }}>
                    {card.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {sezione === 'clienti' && <Clients />}
        {sezione === 'prodotti' && <Products />}
        {sezione === 'preventivi' && <Quotes />}
        {sezione === 'contratti' && <Contracts />}
        {sezione === 'agenda' && <Agenda />}
        {sezione === 'impostazioni' && <Settings />}
      </main>
    </div>
  );
}

export default App;
