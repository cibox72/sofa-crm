import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Clients() {
  const [clienti, setClienti] = useState([]);
  const [modalita, setModalita] = useState('lista');
  const [clienteCorrente, setClienteCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [ricerca, setRicerca] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const formVuoto = {
    id: '',
    tipo: 'privato',
    nome: '',
    cognome: '',
    azienda: '',
    codiceFiscale: '',
    pIva: '',
    indirizzo: '',
    citta: '',
    cap: '',
    provincia: '',
    telefono: '',
    email: '',
    note: ''
  };

  const [form, setForm] = useState(formVuoto);

  useEffect(() => {
    caricaClienti();
  }, []);

  const caricaClienti = () => {
    setLoading(true);
    fetch(`${API_URL}/api/clienti`)
      .then(res => res.json())
      .then(data => {
        setClienti(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const mappaClienteDaDb = (c) => ({
    id: c.id,
    tipo: c.tipo || 'privato',
    nome: c.nome || '',
    cognome: c.cognome || '',
    azienda: c.azienda || '',
    codiceFiscale: c.codice_fiscale || '',
    pIva: c.p_iva || '',
    indirizzo: c.indirizzo || '',
    citta: c.citta || '',
    cap: c.cap || '',
    provincia: c.provincia || '',
    telefono: c.telefono || '',
    email: c.email || '',
    note: c.note || ''
  });

  const handleNuovo = () => {
    setForm(formVuoto);
    setClienteCorrente(null);
    setModalita('form');
    setMessaggio('');
  };

  const handleVedi = (c) => {
    setForm(mappaClienteDaDb(c));
    setClienteCorrente(c.id);
    setModalita('vista');
    setMessaggio('');
  };

  const handleModifica = (c) => {
    setForm(mappaClienteDaDb(c));
    setClienteCorrente(c.id);
    setModalita('form');
    setMessaggio('');
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare definitivamente questo cliente?')) {
      setSaving(true);
      fetch(`${API_URL}/api/clienti/${encodeURIComponent(id)}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          setClienti(clienti.filter(c => c.id !== id));
          setSaving(false);
          setModalita('lista');
          setMessaggio('Cliente eliminato');
          setTimeout(() => setMessaggio(''), 2000);
        })
        .catch(err => {
          setMessaggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const handleSalva = () => {
    if (form.tipo === 'privato' && !form.nome.trim()) {
      setMessaggio('Inserire il nome del cliente');
      return;
    }
    if (form.tipo === 'azienda' && !form.azienda.trim() && !form.nome.trim()) {
      setMessaggio('Inserire la ragione sociale dell\'azienda');
      return;
    }

    setSaving(true);
    const method = clienteCorrente ? 'PUT' : 'POST';
    const url = clienteCorrente
      ? `${API_URL}/api/clienti/${encodeURIComponent(clienteCorrente)}`
      : `${API_URL}/api/clienti`;

    const body = {
      id: clienteCorrente || ('CLI-' + Date.now().toString().slice(-6)),
      tipo: form.tipo,
      nome: form.tipo === 'azienda' && !form.nome.trim() ? form.azienda : form.nome,
      cognome: form.cognome,
      azienda: form.azienda,
      codiceFiscale: form.codiceFiscale,
      pIva: form.pIva,
      indirizzo: form.indirizzo,
      citta: form.citta,
      cap: form.cap,
      provincia: form.provincia,
      telefono: form.telefono,
      email: form.email,
      note: form.note
    };

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(res => res.json())
      .then(data => {
        if (data.ok) {
          caricaClienti();
          setMessaggio('Cliente salvato correttamente');
          setSaving(false);
          setTimeout(() => {
            setModalita('lista');
            setMessaggio('');
          }, 1000);
        } else {
          setMessaggio('Errore nel salvataggio: ' + (data.error || ''));
          setSaving(false);
        }
      })
      .catch(err => {
        setMessaggio('Errore: ' + err.message);
        setSaving(false);
      });
  };

  const apriGoogleMaps = (indirizzo, cap, citta, provincia) => {
    const destinazione = [indirizzo, cap, citta, provincia].filter(Boolean).join(', ');
    if (!destinazione.trim()) return;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destinazione)}`, '_blank');
  };

  const clientiFiltrati = clienti.filter(c => {
    if (!ricerca.trim()) return true;
    const q = ricerca.toLowerCase();
    return (
      (c.nome || '').toLowerCase().includes(q) ||
      (c.cognome || '').toLowerCase().includes(q) ||
      (c.azienda || '').toLowerCase().includes(q) ||
      (c.citta || '').toLowerCase().includes(q) ||
      (c.telefono || '').toLowerCase().includes(q)
    );
  });

  const inputStyle = {
    width: '100%',
    padding: '0.7rem',
    border: '1px solid #e0e0e0',
    borderRadius: '4px',
    fontSize: '0.9rem',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    background: '#fff'
  };

  const inputReadOnlyStyle = {
    ...inputStyle,
    background: '#f8f8f8',
    color: '#333'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#555',
    marginBottom: '0.4rem',
    fontWeight: '500'
  };

  const buttonStyle = {
    padding: '0.65rem 1.3rem',
    background: '#111',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginRight: '0.4rem'
  };

  const buttonSecondaryStyle = {
    ...buttonStyle,
    background: '#fff',
    color: '#111',
    border: '1px solid #111'
  };

  const buttonDangerStyle = {
    ...buttonStyle,
    background: '#fff',
    color: '#c62828',
    border: '1px solid #c62828'
  };

  const buttonSmallStyle = {
    padding: '0.3rem 0.6rem',
    background: '#fff',
    color: '#111',
    border: '1px solid #111',
    borderRadius: '3px',
    cursor: 'pointer',
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginRight: '0.3rem'
  };

  const buttonSmallDangerStyle = {
    ...buttonSmallStyle,
    color: '#c62828',
    borderColor: '#c62828'
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento clienti...</div>;
  }

  // MODALITA VISTA (Sola lettura)
  if (modalita === 'vista') {
    const indirizzoCompleto = [form.indirizzo, form.cap, form.citta, form.provincia].filter(Boolean).join(', ');
    return (
      <div style={{ maxWidth: '850px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Scheda Cliente</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Cod. <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong> — Tipologia: <strong>{form.tipo === 'azienda' ? 'Azienda' : 'Privato'}</strong>
            </p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna alla lista</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          {form.tipo === 'azienda' ? (
            <>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Ragione Sociale</label>
                <div style={inputReadOnlyStyle}><strong>{form.azienda || form.nome}</strong></div>
              </div>
              <div>
                <label style={labelStyle}>Referente</label>
                <div style={inputReadOnlyStyle}>{`${form.nome} ${form.cognome}`.trim() || '-'}</div>
              </div>
              <div>
                <label style={labelStyle}>Partita IVA</label>
                <div style={inputReadOnlyStyle}>{form.pIva || '-'}</div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label style={labelStyle}>Nome</label>
                <div style={inputReadOnlyStyle}><strong>{form.nome || '-'}</strong></div>
              </div>
              <div>
                <label style={labelStyle}>Cognome</label>
                <div style={inputReadOnlyStyle}><strong>{form.cognome || '-'}</strong></div>
              </div>
              <div>
                <label style={labelStyle}>Codice Fiscale</label>
                <div style={inputReadOnlyStyle}>{form.codiceFiscale || '-'}</div>
              </div>
              <div>
                <label style={labelStyle}>Partita IVA (opzionale)</label>
                <div style={inputReadOnlyStyle}>{form.pIva || '-'}</div>
              </div>
            </>
          )}

          <div>
            <label style={labelStyle}>Telefono</label>
            <div style={inputReadOnlyStyle}>{form.telefono || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <div style={inputReadOnlyStyle}>{form.email || '-'}</div>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Indirizzo completo</label>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <div style={{ ...inputReadOnlyStyle, flex: 1 }}>{indirizzoCompleto || '-'}</div>
              {indirizzoCompleto && (
                <button
                  onClick={() => apriGoogleMaps(form.indirizzo, form.cap, form.citta, form.provincia)}
                  style={buttonSecondaryStyle}
                >
                  Apri Maps
                </button>
              )}
            </div>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Note</label>
            <div style={{ ...inputReadOnlyStyle, minHeight: '60px', whiteSpace: 'pre-wrap' }}>{form.note || '-'}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
          <button onClick={() => setModalita('form')} style={buttonStyle}>Modifica</button>
          <button onClick={() => handleElimina(form.id)} style={buttonDangerStyle}>Elimina</button>
        </div>
      </div>
    );
  }

  // MODALITA FORM (Nuovo / Modifica)
  if (modalita === 'form') {
    return (
      <div style={{ maxWidth: '850px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
              {clienteCorrente ? 'Modifica cliente' : 'Nuovo cliente'}
            </h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Compila i dati anagrafici e di contatto</p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna alla lista</button>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={labelStyle}>Tipologia cliente</label>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={() => setForm({ ...form, tipo: 'privato' })}
              style={form.tipo === 'privato' ? buttonStyle : buttonSecondaryStyle}
            >
              Privato
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, tipo: 'azienda' })}
              style={form.tipo === 'azienda' ? buttonStyle : buttonSecondaryStyle}
            >
              Azienda
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          {form.tipo === 'azienda' ? (
            <>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Ragione Sociale *</label>
                <input type="text" name="azienda" value={form.azienda} onChange={handleChange} placeholder="Es. Arredamenti Rossi Srl" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Nome referente</label>
                <input type="text" name="nome" value={form.nome} onChange={handleChange} placeholder="Es. Mario" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Cognome referente</label>
                <input type="text" name="cognome" value={form.cognome} onChange={handleChange} placeholder="Es. Rossi" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Partita IVA</label>
                <input type="text" name="pIva" value={form.pIva} onChange={handleChange} placeholder="Es. 01234567890" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Codice Fiscale</label>
                <input type="text" name="codiceFiscale" value={form.codiceFiscale} onChange={handleChange} style={inputStyle} />
              </div>
            </>
          ) : (
            <>
              <div>
                <label style={labelStyle}>Nome *</label>
                <input type="text" name="nome" value={form.nome} onChange={handleChange} placeholder="Es. Mario" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Cognome</label>
                <input type="text" name="cognome" value={form.cognome} onChange={handleChange} placeholder="Es. Rossi" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Codice Fiscale</label>
                <input type="text" name="codiceFiscale" value={form.codiceFiscale} onChange={handleChange} placeholder="Es. RSSMRA80A01B602X" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Partita IVA (opzionale)</label>
                <input type="text" name="pIva" value={form.pIva} onChange={handleChange} style={inputStyle} />
              </div>
            </>
          )}

          <div>
            <label style={labelStyle}>Telefono</label>
            <input type="text" name="telefono" value={form.telefono} onChange={handleChange} placeholder="Es. 3331234567" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Es. mario.rossi@email.it" style={inputStyle} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Indirizzo</label>
            <input type="text" name="indirizzo" value={form.indirizzo} onChange={handleChange} placeholder="Es. Via Roma 123" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Citta</label>
            <input type="text" name="citta" value={form.citta} onChange={handleChange} placeholder="Es. Canicatti" style={inputStyle} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>CAP</label>
              <input type="text" name="cap" value={form.cap} onChange={handleChange} placeholder="Es. 92024" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Provincia</label>
              <input type="text" name="provincia" value={form.provincia} onChange={handleChange} placeholder="Es. AG" style={inputStyle} />
            </div>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Note</label>
            <textarea name="note" value={form.note} onChange={handleChange} rows="3" placeholder="Note sul cliente..." style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
        </div>

        {messaggio && (
          <div style={{
            padding: '0.8rem',
            background: messaggio.includes('correttamente') ? '#e8f5e9' : '#ffebee',
            color: messaggio.includes('correttamente') ? '#2e7d32' : '#c62828',
            borderRadius: '4px',
            marginBottom: '1rem',
            fontSize: '0.9rem'
          }}>
            {messaggio}
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={handleSalva} style={buttonStyle} disabled={saving}>
            {saving ? 'Salvataggio...' : 'Salva cliente'}
          </button>
          <button onClick={() => setModalita(clienteCorrente ? 'vista' : 'lista')} style={buttonSecondaryStyle}>Annulla</button>
        </div>
      </div>
    );
  }

  // MODALITA LISTA
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Archivio Clienti</h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            {clientiFiltrati.length} {clientiFiltrati.length === 1 ? 'cliente' : 'clienti'}
          </p>
        </div>
        <button onClick={handleNuovo} style={buttonStyle}>Nuovo cliente</button>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          value={ricerca}
          onChange={(e) => setRicerca(e.target.value)}
          placeholder="Cerca per nome, azienda, citta o telefono..."
          style={{ width: '100%', maxWidth: '400px', padding: '0.7rem', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '0.9rem' }}
        />
      </div>

      {messaggio && (
        <div style={{ padding: '0.8rem', background: '#e8f5e9', color: '#2e7d32', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.9rem' }}>
          {messaggio}
        </div>
      )}

      {clientiFiltrati.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
          Nessun cliente trovato. Clicca "Nuovo cliente" per iniziare.
        </div>
      ) : (
        <div style={{ border: '1px solid #e5e5e5' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f8f8', borderBottom: '1px solid #e5e5e5' }}>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Cliente / Azienda</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Tipo</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Telefono</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Citta</th>
                <th style={{ padding: '0.8rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Azioni</th>
              </tr>
            </thead>
            <tbody>
              {clientiFiltrati.map(c => {
                const nomeVis = c.tipo === 'azienda'
                  ? (c.azienda || c.nome)
                  : `${c.nome} ${c.cognome || ''}`.trim();
                return (
                  <tr key={c.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{nomeVis}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.75rem', textTransform: 'uppercase', color: '#666' }}>{c.tipo || 'privato'}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.telefono || '-'}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.citta || '-'}</td>
                    <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                      <button onClick={() => handleVedi(c)} style={buttonSmallStyle}>Vedi</button>
                      <button onClick={() => handleModifica(c)} style={buttonSmallStyle}>Modifica</button>
                      {c.indirizzo && (
                        <button onClick={() => apriGoogleMaps(c.indirizzo, c.cap, c.citta, c.provincia)} style={buttonSmallStyle}>Maps</button>
                      )}
                      <button onClick={() => handleElimina(c.id)} style={buttonSmallDangerStyle}>Elimina</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Clients;
