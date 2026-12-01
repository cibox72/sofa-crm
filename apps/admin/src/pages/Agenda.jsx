import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Agenda() {
  const [appuntamenti, setAppuntamenti] = useState([]);
  const [modalita, setModalita] = useState('lista');
  const [appuntamentoCorrente, setAppuntamentoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filtroMese, setFiltroMese] = useState(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    fetch(`${API_URL}/api/agenda`)
      .then(res => res.json())
      .then(data => {
        setAppuntamenti(data || []);
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  }, []);

  const formVuoto = {
    id: '',
    data: new Date().toISOString().split('T')[0],
    ora: '09:00',
    tipo: 'appuntamento',
    cliente: '',
    telefono: '',
    prodotto: '',
    note: '',
    stato: 'programmato'
  };

  const [form, setForm] = useState(formVuoto);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, id: 'APP-' + Date.now().toString().slice(-6) });
    setAppuntamentoCorrente(null);
    setModalita('form');
  };

  const handleModifica = (app) => {
    setForm({
      id: app.id,
      data: app.data,
      ora: app.ora,
      tipo: app.tipo,
      cliente: app.cliente || '',
      telefono: app.telefono || '',
      prodotto: app.prodotto || '',
      note: app.note || '',
      stato: app.stato
    });
    setAppuntamentoCorrente(app.id);
    setModalita('form');
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare questo appuntamento?')) {
      setSaving(true);
      fetch(`${API_URL}/api/agenda/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          const aggiornati = appuntamenti.filter(a => a.id !== id);
          setAppuntamenti(aggiornati);
          setSaving(false);
        })
        .catch(err => {
          setMessaggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const handleSalva = () => {
    if (!form.data.trim()) {
      setMessaggio('Inserire la data');
      return;
    }
    if (!form.ora.trim()) {
      setMessaggio('Inserire l\'ora');
      return;
    }

    setSaving(true);
    const method = appuntamentoCorrente ? 'PUT' : 'POST';
    const url = appuntamentoCorrente
      ? `${API_URL}/api/agenda/${form.id}`
      : `${API_URL}/api/agenda`;

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
      .then(res => res.json())
      .then(data => {
        if (data.ok) {
          fetch(`${API_URL}/api/agenda`)
            .then(res => res.json())
            .then(data => {
              setAppuntamenti(data || []);
              setMessaggio('Appuntamento salvato correttamente');
              setSaving(false);
              setTimeout(() => {
                setModalita('lista');
                setMessaggio('');
              }, 1500);
            });
        } else {
          setMessaggio('Errore nel salvataggio');
          setSaving(false);
        }
      })
      .catch(err => {
        setMessaggio('Errore: ' + err.message);
        setSaving(false);
      });
  };

  const handleCambiaStato = (id, nuovoStato) => {
    const app = appuntamenti.find(a => a.id === id);
    if (!app) return;
    fetch(`${API_URL}/api/agenda/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...app, stato: nuovoStato })
    })
      .then(res => res.json())
      .then(() => {
        fetch(`${API_URL}/api/agenda`)
          .then(res => res.json())
          .then(data => setAppuntamenti(data || []));
      });
  };

  const appuntamentiFiltrati = appuntamenti.filter(a => a.data && a.data.startsWith(filtroMese));

  const tipoLabel = {
    appuntamento: { bg: '#e3f2fd', color: '#1565c0', testo: 'Appuntamento' },
    consegna: { bg: '#e8f5e9', color: '#2e7d32', testo: 'Consegna' },
    sopralluogo: { bg: '#fff3e0', color: '#e65100', testo: 'Sopralluogo' },
    chiamata: { bg: '#f3e5f5', color: '#6a1b9a', testo: 'Chiamata' },
    altro: { bg: '#f5f5f5', color: '#666', testo: 'Altro' }
  };

  const statoLabel = {
    programmato: { bg: '#fff9c4', color: '#f57f17', testo: 'Programmato' },
    completato: { bg: '#e8f5e9', color: '#2e7d32', testo: 'Completato' },
    annullato: { bg: '#ffebee', color: '#c62828', testo: 'Annullato' }
  };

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
    padding: '0.7rem 1.5rem',
    background: '#111',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginRight: '0.5rem'
  };

  const buttonSecondaryStyle = {
    ...buttonStyle,
    background: '#fff',
    color: '#111',
    border: '1px solid #111'
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento agenda...</div>;
  }

  if (modalita === 'lista') {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Agenda</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              {appuntamentiFiltrati.length} {appuntamentiFiltrati.length === 1 ? 'appuntamento' : 'appuntamenti'} nel mese selezionato
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <label style={{ fontSize: '0.85rem', color: '#555' }}>Mese:</label>
            <input
              type="month"
              value={filtroMese}
              onChange={(e) => setFiltroMese(e.target.value)}
              style={{ padding: '0.5rem', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '0.9rem' }}
            />
            <button onClick={handleNuovo} style={buttonStyle}>Nuovo appuntamento</button>
          </div>
        </div>

        {appuntamentiFiltrati.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
            Nessun appuntamento nel mese selezionato. Clicca "Nuovo appuntamento" per iniziare.
          </div>
        ) : (
          <div style={{ border: '1px solid #e5e5e5' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f8f8', borderBottom: '1px solid #e5e5e5' }}>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Data</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Ora</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Tipo</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Cliente</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Prodotto</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Stato</th>
                  <th style={{ padding: '0.8rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Azioni</th>
                </tr>
              </thead>
              <tbody>
                {appuntamentiFiltrati.sort((a, b) => (a.data + a.ora).localeCompare(b.data + b.ora)).map(a => (
                  <tr key={a.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{new Date(a.data).toLocaleDateString('it-IT')}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{a.ora}</td>
                    <td style={{ padding: '0.8rem' }}>
                      <span style={{
                        padding: '0.2rem 0.6rem',
                        background: tipoLabel[a.tipo]?.bg || '#f5f5f5',
                        color: tipoLabel[a.tipo]?.color || '#666',
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        borderRadius: '3px'
                      }}>
                        {tipoLabel[a.tipo]?.testo || a.tipo}
                      </span>
                    </td>
                    <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{a.cliente || '-'}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{a.prodotto || '-'}</td>
                    <td style={{ padding: '0.8rem' }}>
                      <select
                        value={a.stato}
                        onChange={(e) => handleCambiaStato(a.id, e.target.value)}
                        style={{
                          padding: '0.3rem 0.5rem',
                          background: statoLabel[a.stato]?.bg || '#f5f5f5',
                          color: statoLabel[a.stato]?.color || '#666',
                          border: 'none',
                          borderRadius: '3px',
                          fontSize: '0.75rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="programmato">Programmato</option>
                        <option value="completato">Completato</option>
                        <option value="annullato">Annullato</option>
                      </select>
                    </td>
                    <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                      <button onClick={() => handleModifica(a)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Modifica</button>
                      <button onClick={() => handleElimina(a.id)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem', color: '#c62828', borderColor: '#c62828' }}>Elimina</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
            {appuntamentoCorrente ? 'Modifica appuntamento' : 'Nuovo appuntamento'}
          </h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            Codice: <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong>
          </p>
        </div>
        <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna alla lista</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
        <div>
          <label style={labelStyle}>Data *</label>
          <input type="date" name="data" value={form.data} onChange={handleChange} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Ora *</label>
          <input type="time" name="ora" value={form.ora} onChange={handleChange} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Tipo</label>
          <select name="tipo" value={form.tipo} onChange={handleChange} style={inputStyle}>
            <option value="appuntamento">Appuntamento</option>
            <option value="consegna">Consegna</option>
            <option value="sopralluogo">Sopralluogo</option>
            <option value="chiamata">Chiamata</option>
            <option value="altro">Altro</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Stato</label>
          <select name="stato" value={form.stato} onChange={handleChange} style={inputStyle}>
            <option value="programmato">Programmato</option>
            <option value="completato">Completato</option>
            <option value="annullato">Annullato</option>
          </select>
        </div>
        <div>
          <label style={labelStyle}>Nome cliente</label>
          <input type="text" name="cliente" value={form.cliente} onChange={handleChange} placeholder="Es. Mario Rossi" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Telefono</label>
          <input type="text" name="telefono" value={form.telefono} onChange={handleChange} placeholder="Es. 393331234567" style={inputStyle} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Prodotto di riferimento</label>
          <input type="text" name="prodotto" value={form.prodotto} onChange={handleChange} placeholder="Es. Divano Milano 001" style={inputStyle} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Note</label>
          <textarea name="note" value={form.note} onChange={handleChange} rows="4" placeholder="Dettagli dell'appuntamento..." style={{ ...inputStyle, resize: 'vertical' }} />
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
          {saving ? 'Salvataggio...' : 'Salva appuntamento'}
        </button>
        <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Annulla</button>
      </div>
    </div>
  );
}

export default Agenda;
