import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Agenda() {
  const [appuntamenti, setAppuntamenti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [dataSelezionata, setDataSelezionata] = useState(new Date().toISOString().split('T')[0]);
  const [modalita, setModalita] = useState('giorno');
  const [appuntamentoCorrente, setAppuntamentoCorrente] = useState(null);
  const [numeroWhatsApp, setNumeroWhatsApp] = useState('');
  const [messaggio, setMessaggio] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const oreGiornata = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
    '14:00', '15:00', '16:00', '17:00', '18:00', '19:00',
    '20:00', '21:00', '22:00', '23:00', '00:00'
  ];

  useEffect(() => {
    caricaDati();
  }, []);

  const caricaDati = () => {
    Promise.all([
      fetch(`${API_URL}/api/agenda`).then(r => r.json()),
      fetch(`${API_URL}/api/clienti`).then(r => r.json()),
      fetch(`${API_URL}/api/prodotti`).then(r => r.json()),
      fetch(`${API_URL}/api/negozio`).then(r => r.json())
    ])
      .then(([ag, cli, prod, neg]) => {
        setAppuntamenti(ag || []);
        setClienti(cli || []);
        setProdotti(prod || []);
        setNegozio(neg || {});
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  };

  const formVuoto = {
    id: '',
    data: dataSelezionata,
    ora: '09:00',
    tipo: 'appuntamento',
    clienteId: '',
    cliente: '',
    telefono: '',
    indirizzo: '',
    prodottoId: '',
    prodotto: '',
    note: '',
    stato: 'programmato'
  };

  const [form, setForm] = useState(formVuoto);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const handleSelezionaCliente = (e) => {
    const id = e.target.value;
    const c = clienti.find(item => item.id === id);
    if (c) {
      const nomeCompleto = c.tipo === 'azienda'
        ? (c.azienda || c.nome)
        : `${c.nome} ${c.cognome || ''}`.trim();
      const indCompleto = [c.indirizzo, c.cap, c.citta, c.provincia].filter(Boolean).join(', ');
      setForm({
        ...form,
        clienteId: id,
        cliente: nomeCompleto,
        telefono: c.telefono || '',
        indirizzo: indCompleto
      });
    } else {
      setForm({ ...form, clienteId: '' });
    }
  };

  const handleSelezionaProdotto = (e) => {
    const id = e.target.value;
    const p = prodotti.find(item => item.id === id);
    if (p) {
      setForm({
        ...form,
        prodottoId: id,
        prodotto: `${p.nome} (${p.id})`
      });
    } else {
      setForm({ ...form, prodottoId: '' });
    }
  };

  const cambiaGiorno = (delta) => {
    const d = new Date(dataSelezionata);
    d.setDate(d.getDate() + delta);
    setDataSelezionata(d.toISOString().split('T')[0]);
  };

  const handleNuovo = (oraPredefinita = '09:00') => {
    setForm({
      ...formVuoto,
      data: dataSelezionata,
      ora: oraPredefinita
    });
    setAppuntamentoCorrente(null);
    setModalita('form');
    setMessaggio('');
  };

  const handleModifica = (app) => {
    setForm({
      id: app.id,
      data: app.data || dataSelezionata,
      ora: app.ora || '09:00',
      tipo: app.tipo || 'appuntamento',
      clienteId: '',
      cliente: app.cliente || '',
      telefono: app.telefono || '',
      indirizzo: app.indirizzo || '',
      prodottoId: '',
      prodotto: app.prodotto || '',
      note: app.note || '',
      stato: app.stato || 'programmato'
    });
    setAppuntamentoCorrente(app.id);
    setModalita('form');
    setMessaggio('');
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare definitivamente questo impegno dall\'agenda?')) {
      setSaving(true);
      fetch(`${API_URL}/api/agenda/${encodeURIComponent(id)}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          setAppuntamenti(appuntamenti.filter(a => a.id !== id));
          setSaving(false);
          setModalita('giorno');
          setMessaggio('Impegno eliminato');
          setTimeout(() => setMessaggio(''), 2000);
        })
        .catch(err => {
          setMessaggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const handleSalva = () => {
    if (!form.cliente.trim()) {
      setMessaggio('Inserire il nome del cliente o il riferimento');
      return;
    }

    setSaving(true);
    const method = appuntamentoCorrente ? 'PUT' : 'POST';
    const url = appuntamentoCorrente
      ? `${API_URL}/api/agenda/${encodeURIComponent(form.id)}`
      : `${API_URL}/api/agenda`;

    const body = {
      id: form.id || ('APP-' + Date.now().toString().slice(-6)),
      data: form.data,
      ora: form.ora,
      tipo: form.tipo,
      cliente: form.cliente,
      telefono: form.telefono,
      indirizzo: form.indirizzo,
      prodotto: form.prodotto,
      note: form.note,
      stato: form.stato
    };

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(res => res.json())
      .then(data => {
        if (data.ok) {
          setDataSelezionata(form.data);
          caricaDati();
          setMessaggio('Impegno salvato correttamente');
          setSaving(false);
          setTimeout(() => {
            setModalita('giorno');
            setMessaggio('');
          }, 1000);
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

  const apriMaps = (indirizzo) => {
    if (!indirizzo) return;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(indirizzo)}`, '_blank');
  };

  const appuntamentiDelGiorno = appuntamenti
    .filter(a => a.data === dataSelezionata)
    .sort((a, b) => (a.ora || '').localeCompare(b.ora || ''));

  const handleInviaGiornataWhatsApp = () => {
    if (!numeroWhatsApp.trim()) {
      setMessaggio('Inserire un numero di telefono per inviare il riepilogo');
      return;
    }

    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const dataFormattata = new Date(dataSelezionata + 'T12:00:00').toLocaleDateString('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    let testo = `*AGENDA ${nomeNegozio.toUpperCase()}*\nData: ${dataFormattata}\n\n`;

    if (appuntamentiDelGiorno.length === 0) {
      testo += 'Nessun appuntamento o consegna registrata per questa giornata.';
    } else {
      appuntamentiDelGiorno.forEach((app, idx) => {
        testo += `${idx + 1}. *Ore ${app.ora}* - [${(app.tipo || 'appuntamento').toUpperCase()}]\n`;
        testo += `   Cliente: ${app.cliente || '-'}\n`;
        if (app.telefono) testo += `   Tel: ${app.telefono}\n`;
        if (app.indirizzo) testo += `   Indirizzo: ${app.indirizzo}\n`;
        if (app.prodotto) testo += `   Modello: ${app.prodotto}\n`;
        if (app.note) testo += `   Note: ${app.note}\n`;
        testo += `   Stato: ${app.stato || 'programmato'}\n\n`;
      });
    }

    const numeroPulito = numeroWhatsApp.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${numeroPulito}?text=${encodeURIComponent(testo)}`, '_blank');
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

  const tipoBadge = {
    appuntamento: { bg: '#f5f5f5', color: '#111' },
    consegna: { bg: '#e8f5e9', color: '#2e7d32' },
    sopralluogo: { bg: '#e3f2fd', color: '#1565c0' },
    assistenza: { bg: '#fff3e0', color: '#e65100' }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento agenda...</div>;
  }

  if (modalita === 'form') {
    return (
      <div style={{ maxWidth: '800px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
              {appuntamentoCorrente ? 'Modifica impegno' : 'Nuovo impegno in agenda'}
            </h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Giorno selezionato: <strong>{new Date(form.data + 'T12:00:00').toLocaleDateString('it-IT')}</strong>
            </p>
          </div>
          <button onClick={() => setModalita('giorno')} style={buttonSecondaryStyle}>Torna all'agenda</button>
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
            <label style={labelStyle}>Tipologia</label>
            <select name="tipo" value={form.tipo} onChange={handleChange} style={inputStyle}>
              <option value="appuntamento">Appuntamento in showroom</option>
              <option value="consegna">Consegna a domicilio</option>
              <option value="sopralluogo">Sopralluogo / Rilievo misure</option>
              <option value="assistenza">Assistenza / Riparazione</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Stato</label>
            <select name="stato" value={form.stato} onChange={handleChange} style={inputStyle}>
              <option value="programmato">Programmato</option>
              <option value="confermato">Confermato</option>
              <option value="completato">Completato</option>
              <option value="annullato">Annullato</option>
            </select>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Richiama cliente dall'archivio</label>
            <select value={form.clienteId} onChange={handleSelezionaCliente} style={inputStyle}>
              <option value="">-- Seleziona un cliente o inserisci manualmente --</option>
              {clienti.map(c => {
                const nomeVis = c.tipo === 'azienda' ? (c.azienda || c.nome) : `${c.nome} ${c.cognome || ''}`.trim();
                return <option key={c.id} value={c.id}>{nomeVis}</option>;
              })}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Cliente / Riferimento *</label>
            <input type="text" name="cliente" value={form.cliente} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Telefono</label>
            <input type="text" name="telefono" value={form.telefono} onChange={handleChange} style={inputStyle} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Indirizzo (per consegne e sopralluoghi)</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="text" name="indirizzo" value={form.indirizzo} onChange={handleChange} style={inputStyle} />
              {form.indirizzo && (
                <button type="button" onClick={() => apriMaps(form.indirizzo)} style={buttonSecondaryStyle}>Maps</button>
              )}
            </div>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Richiama modello dal catalogo</label>
            <select value={form.prodottoId} onChange={handleSelezionaProdotto} style={inputStyle}>
              <option value="">-- Seleziona un modello o scrivi sotto --</option>
              {prodotti.map(p => (
                <option key={p.id} value={p.id}>{p.id} - {p.nome}</option>
              ))}
            </select>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Prodotto / Modello interessato</label>
            <input type="text" name="prodotto" value={form.prodotto} onChange={handleChange} style={inputStyle} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Note</label>
            <textarea name="note" value={form.note} onChange={handleChange} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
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

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button onClick={handleSalva} style={buttonStyle} disabled={saving}>
            {saving ? 'Salvataggio...' : 'Salva'}
          </button>
          <button onClick={() => setModalita('giorno')} style={buttonSecondaryStyle}>Annulla</button>
          {appuntamentoCorrente && (
            <button onClick={() => handleElimina(form.id)} style={buttonDangerStyle}>Elimina</button>
          )}
        </div>
      </div>
    );
  }

  const dataEstesa = new Date(dataSelezionata + 'T12:00:00').toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem', textTransform: 'capitalize' }}>
            {dataEstesa}
          </h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            {appuntamentiDelGiorno.length} {appuntamentiDelGiorno.length === 1 ? 'impegno programmato' : 'impegni programmati'}
          </p>
        </div>
        <button onClick={() => handleNuovo('09:00')} style={buttonStyle}>Nuovo impegno</button>
      </div>

      {/* BARRA NAVIGAZIONE DATE */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#f8f8f8', border: '1px solid #e0e0e0', borderRadius: '4px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button onClick={() => cambiaGiorno(-1)} style={buttonSecondaryStyle}>Giorno Prec.</button>
          <button onClick={() => setDataSelezionata(new Date().toISOString().split('T')[0])} style={buttonSecondaryStyle}>Oggi</button>
          <button onClick={() => cambiaGiorno(1)} style={buttonSecondaryStyle}>Giorno Succ.</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Vai alla data:</span>
          <input
            type="date"
            value={dataSelezionata}
            onChange={(e) => setDataSelezionata(e.target.value)}
            style={{ padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.9rem' }}
          />
        </div>
      </div>

      {/* INVIO RIEPILOGO GIORNATA SU WHATSAPP */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '1rem', border: '1px solid #e0e0e0', background: '#fafafa', borderRadius: '4px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '220px' }}>
          <label style={labelStyle}>Invia appuntamenti del giorno su WhatsApp</label>
          <input
            type="text"
            value={numeroWhatsApp}
            onChange={(e) => setNumeroWhatsApp(e.target.value)}
            placeholder="Inserisci numero WhatsApp (es. 393331234567)..."
            style={inputStyle}
          />
        </div>
        <div style={{ alignSelf: 'flex-end' }}>
          <button onClick={handleInviaGiornataWhatsApp} style={buttonStyle}>
            Invia su WhatsApp
          </button>
        </div>
      </div>

      {messaggio && (
        <div style={{
          padding: '0.8rem',
          background: '#ffebee',
          color: '#c62828',
          borderRadius: '4px',
          marginBottom: '1rem',
          fontSize: '0.9rem'
        }}>
          {messaggio}
        </div>
      )}

      {/* GRIGLIA ORARIA IN STILE AGENDA CARTACEA (08:00 - 00:00) */}
      <div style={{ border: '1px solid #d5d5d5', background: '#fff' }}>
        {oreGiornata.map((oraSlot) => {
          const oraPrefisso = oraSlot.slice(0, 2);
          const impegniFascia = appuntamentiDelGiorno.filter(a => (a.ora || '').startsWith(oraPrefisso));

          return (
            <div
              key={oraSlot}
              style={{
                display: 'flex',
                borderBottom: '1px solid #e5e5e5',
                minHeight: '58px',
                background: impegniFascia.length > 0 ? '#fcfcfc' : '#fff'
              }}
            >
              <div style={{
                width: '85px',
                padding: '0.8rem',
                borderRight: '2px solid #d0d0d0',
                fontFamily: 'monospace',
                fontSize: '0.95rem',
                fontWeight: '600',
                color: '#333',
                background: '#f8f8f8',
                flexShrink: 0
              }}>
                {oraSlot}
              </div>

              <div style={{ flex: 1, padding: '0.6rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center' }}>
                {impegniFascia.length === 0 ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#ccc', fontSize: '0.8rem' }}>—</span>
                    <button
                      onClick={() => handleNuovo(oraSlot)}
                      style={{
                        background: 'transparent',
                        border: '1px dashed #ccc',
                        color: '#777',
                        padding: '0.2rem 0.6rem',
                        fontSize: '0.7rem',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}
                    >
                      + Aggiungi
                    </button>
                  </div>
                ) : (
                  impegniFascia.map(app => (
                    <div
                      key={app.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.6rem 0.8rem',
                        border: '1px solid #ddd',
                        borderLeft: '4px solid #111',
                        background: '#fff',
                        borderRadius: '3px',
                        flexWrap: 'wrap',
                        gap: '0.5rem'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                          <strong style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{app.ora}</strong>
                          <span style={{
                            padding: '0.15rem 0.5rem',
                            background: tipoBadge[app.tipo]?.bg || '#f5f5f5',
                            color: tipoBadge[app.tipo]?.color || '#111',
                            fontSize: '0.68rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.06em',
                            borderRadius: '3px'
                          }}>
                            {app.tipo}
                          </span>
                          <strong style={{ fontSize: '0.95rem' }}>{app.cliente}</strong>
                          {app.telefono && <span style={{ fontSize: '0.8rem', color: '#666' }}>({app.telefono})</span>}
                        </div>
                        {app.prodotto && (
                          <div style={{ fontSize: '0.82rem', color: '#444' }}>Modello: {app.prodotto}</div>
                        )}
                        {app.indirizzo && (
                          <div style={{ fontSize: '0.82rem', color: '#555' }}>Indirizzo: {app.indirizzo}</div>
                        )}
                        {app.note && (
                          <div style={{ fontSize: '0.8rem', color: '#777', fontStyle: 'italic' }}>{app.note}</div>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        {app.indirizzo && (
                          <button onClick={() => apriMaps(app.indirizzo)} style={buttonSmallStyle}>Maps</button>
                        )}
                        <button onClick={() => handleModifica(app)} style={buttonSmallStyle}>Modifica</button>
                        <button onClick={() => handleElimina(app.id)} style={buttonSmallDangerStyle}>Elimina</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Agenda;
