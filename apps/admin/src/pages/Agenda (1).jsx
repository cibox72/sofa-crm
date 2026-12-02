import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Agenda() {
  const [appuntamenti, setAppuntamenti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [dataSelezionata, setDataSelezionata] = useState(new Date().toISOString().split('T')[0]);
  const [modalita, setModalita] = useState('giorno');
  const [idCorrente, setIdCorrente] = useState(null);
  const [numeroWhatsAppGiorno, setNumeroWhatsAppGiorno] = useState('');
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
    data: dataSelezionata,
    ora: '09:00',
    tipo: 'appuntamento',
    clienteId: '',
    cliente: '',
    telefono: '',
    indirizzo: '',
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
    const cli = clienti.find(c => c.id === id);
    if (cli) {
      const nomeCompleto = cli.tipo === 'azienda'
        ? (cli.azienda || cli.nome)
        : `${cli.nome} ${cli.cognome || ''}`.trim();
      const indirizzoCompleto = [cli.indirizzo, cli.cap, cli.citta, cli.provincia].filter(Boolean).join(', ');
      setForm({
        ...form,
        clienteId: id,
        cliente: nomeCompleto,
        telefono: cli.telefono || '',
        indirizzo: indirizzoCompleto
      });
    } else {
      setForm({ ...form, clienteId: '' });
    }
  };

  const cambiaGiorno = (delta) => {
    const d = new Date(dataSelezionata + 'T12:00:00');
    d.setDate(d.getDate() + delta);
    setDataSelezionata(d.toISOString().split('T')[0]);
    setMessaggio('');
  };

  const handleNuovo = (oraPreimpostata = '09:00') => {
    setForm({
      ...formVuoto,
      data: dataSelezionata,
      ora: oraPreimpostata
    });
    setIdCorrente(null);
    setModalita('form');
    setMessaggio('');
  };

  const handleModifica = (app) => {
    setForm({
      data: app.data || dataSelezionata,
      ora: app.ora || '09:00',
      tipo: app.tipo || 'appuntamento',
      clienteId: '',
      cliente: app.cliente || '',
      telefono: app.telefono || '',
      indirizzo: app.indirizzo || '',
      prodotto: app.prodotto || '',
      note: app.note || '',
      stato: app.stato || 'programmato'
    });
    setIdCorrente(app.id);
    setModalita('form');
    setMessaggio('');
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare definitivamente questo impegno?')) {
      setSaving(true);
      fetch(`${API_URL}/api/agenda/${id}`, { method: 'DELETE' })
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
    if (!form.data || !form.ora) {
      setMessaggio('Inserire data e ora');
      return;
    }
    if (!form.cliente.trim() && !form.note.trim()) {
      setMessaggio('Inserire almeno il nome del cliente o una nota');
      return;
    }

    setSaving(true);
    const method = idCorrente ? 'PUT' : 'POST';
    const url = idCorrente ? `${API_URL}/api/agenda/${idCorrente}` : `${API_URL}/api/agenda`;

    const body = {
      id: idCorrente || ('APP-' + Date.now().toString().slice(-6)),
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
          caricaDati();
          setDataSelezionata(form.data);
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

  const apriGoogleMaps = (indirizzo) => {
    if (!indirizzo || !indirizzo.trim()) return;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(indirizzo)}`, '_blank');
  };

  const appuntamentiDelGiorno = appuntamenti
    .filter(a => a.data === dataSelezionata)
    .sort((a, b) => (a.ora || '').localeCompare(b.ora || ''));

  const handleInviaGiornataWhatsApp = () => {
    if (!numeroWhatsAppGiorno || !numeroWhatsAppGiorno.trim()) {
      setMessaggio('Inserire il numero WhatsApp a cui inviare il riepilogo del giorno');
      return;
    }

    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const dataFormattata = new Date(dataSelezionata + 'T12:00:00').toLocaleDateString('it-IT', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    let testo = `*AGENDA ${nomeNegozio.toUpperCase()}*\n`;
    testo += `Data: ${dataFormattata}\n\n`;

    if (appuntamentiDelGiorno.length === 0) {
      testo += `Nessun appuntamento o consegna in programma per questa giornata.`;
    } else {
      appuntamentiDelGiorno.forEach((app, idx) => {
        const tipoTesto = (app.tipo || 'appuntamento').toUpperCase();
        testo += `${idx + 1}. *Ore ${app.ora}* - [${tipoTesto}]\n`;
        if (app.cliente) testo += `   Cliente: ${app.cliente}\n`;
        if (app.telefono) testo += `   Tel: ${app.telefono}\n`;
        if (app.indirizzo) testo += `   Indirizzo: ${app.indirizzo}\n`;
        if (app.prodotto) testo += `   Modello: ${app.prodotto}\n`;
        if (app.note) testo += `   Note: ${app.note}\n`;
        testo += `\n`;
      });
    }

    let numeroPulito = numeroWhatsAppGiorno.replace(/[^0-9]/g, '');
    if (numeroPulito.length === 10 && numeroPulito.startsWith('3')) {
      numeroPulito = '39' + numeroPulito;
    }

    window.open(`https://wa.me/${numeroPulito}?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const formattaDataIntestazione = (isoDate) => {
    const d = new Date(isoDate + 'T12:00:00');
    return d.toLocaleDateString('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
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
    padding: '0.65rem 1.2rem',
    background: '#111',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em'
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
    appuntamento: { bg: '#f0f0f0', color: '#111', label: 'Appuntamento' },
    consegna: { bg: '#111', color: '#fff', label: 'Consegna' },
    sopralluogo: { bg: '#e3f2fd', color: '#1565c0', label: 'Sopralluogo' },
    assistenza: { bg: '#fff3e0', color: '#e65100', label: 'Assistenza' }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento agenda...</div>;
  }

  // MODALITA FORM (Nuovo / Modifica impegno)
  if (modalita === 'form') {
    return (
      <div style={{ maxWidth: '800px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
              {idCorrente ? 'Modifica impegno' : 'Nuovo impegno in agenda'}
            </h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Compila i dettagli per l'appuntamento o la consegna</p>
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
              <option value="assistenza">Assistenza post-vendita</option>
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

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Richiama cliente dall'archivio</label>
            <select value={form.clienteId} onChange={handleSelezionaCliente} style={inputStyle}>
              <option value="">-- Seleziona un cliente o inserisci manualmente --</option>
              {clienti.map(c => {
                const nomeVis = c.tipo === 'azienda' ? (c.azienda || c.nome) : `${c.nome} ${c.cognome || ''}`.trim();
                return <option key={c.id} value={c.id}>{nomeVis} {c.citta ? `(${c.citta})` : ''}</option>;
              })}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Cliente</label>
            <input type="text" name="cliente" value={form.cliente} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Telefono</label>
            <input type="text" name="telefono" value={form.telefono} onChange={handleChange} style={inputStyle} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>Indirizzo (per consegne e sopralluoghi)</label>
              {form.indirizzo && (
                <button type="button" onClick={() => apriGoogleMaps(form.indirizzo)} style={buttonSmallStyle}>
                  Apri su Google Maps
                </button>
              )}
            </div>
            <input type="text" name="indirizzo" value={form.indirizzo} onChange={handleChange} placeholder="Via, numero civico, città" style={inputStyle} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Modello / Prodotto interessato</label>
            <input type="text" name="prodotto" list="lista-prodotti-agenda" value={form.prodotto} onChange={handleChange} placeholder="Es. Divano modulare o codice modello" style={inputStyle} />
            <datalist id="lista-prodotti-agenda">
              {prodotti.map(p => (
                <option key={p.id} value={`${p.id} - ${p.nome}`} />
              ))}
            </datalist>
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
            {saving ? 'Salvataggio...' : 'Salva impegno'}
          </button>
          <button onClick={() => setModalita('giorno')} style={buttonSecondaryStyle}>Annulla</button>
          {idCorrente && (
            <button onClick={() => handleElimina(idCorrente)} style={buttonDangerStyle}>Elimina</button>
          )}
        </div>
      </div>
    );
  }

  // MODALITA GIORNO (Agenda giornaliera a righe orarie 08:00 - 00:00)
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.2rem', textTransform: 'capitalize' }}>
            {formattaDataIntestazione(dataSelezionata)}
          </h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            {appuntamentiDelGiorno.length} {appuntamentiDelGiorno.length === 1 ? 'impegno in programma' : 'impegni in programma'}
          </p>
        </div>
        <button onClick={() => handleNuovo('09:00')} style={buttonStyle}>Nuovo impegno</button>
      </div>

      {/* Barra navigazione data */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.8rem',
        padding: '0.9rem 1rem',
        background: '#f8f8f8',
        border: '1px solid #e0e0e0',
        borderRadius: '4px',
        marginBottom: '1rem'
      }}>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button onClick={() => cambiaGiorno(-1)} style={buttonSecondaryStyle}>Giorno Prec.</button>
          <button onClick={() => setDataSelezionata(new Date().toISOString().split('T')[0])} style={buttonSecondaryStyle}>Oggi</button>
          <button onClick={() => cambiaGiorno(1)} style={buttonSecondaryStyle}>Giorno Succ.</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Vai alla data:</span>
          <input
            type="date"
            value={dataSelezionata}
            onChange={(e) => e.target.value && setDataSelezionata(e.target.value)}
            style={{ padding: '0.5rem 0.7rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.9rem', background: '#fff' }}
          />
        </div>
      </div>

      {/* Riquadro invio riepilogo giornata su WhatsApp */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.8rem',
        padding: '0.9rem 1rem',
        background: '#fff',
        border: '1px solid #111',
        borderRadius: '4px',
        marginBottom: '1.5rem'
      }}>
        <div>
          <strong style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Invia riepilogo appuntamenti del giorno su WhatsApp
          </strong>
          <span style={{ fontSize: '0.8rem', color: '#666' }}>
            Inserisci un numero qualsiasi (es. collaboratore, trasportatore o cliente) per inviare l'elenco del giorno selezionato.
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="tel"
            value={numeroWhatsAppGiorno}
            onChange={(e) => { setNumeroWhatsAppGiorno(e.target.value); setMessaggio(''); }}
            placeholder="Numero WhatsApp (es. 3331234567)"
            style={{ padding: '0.6rem 0.8rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.9rem', width: '230px' }}
          />
          <button onClick={handleInviaGiornataWhatsApp} style={buttonStyle}>
            Invia WhatsApp
          </button>
        </div>
      </div>

      {messaggio && (
        <div style={{
          padding: '0.8rem',
          background: messaggio.includes('eliminato') ? '#e8f5e9' : '#ffebee',
          color: messaggio.includes('eliminato') ? '#2e7d32' : '#c62828',
          borderRadius: '4px',
          marginBottom: '1rem',
          fontSize: '0.9rem'
        }}>
          {messaggio}
        </div>
      )}

      {/* Griglia oraria stile agenda cartacea */}
      <div style={{ border: '1px solid #d8d8d8', borderRadius: '4px', overflow: 'hidden', background: '#fff' }}>
        {oreGiornata.map((oraSlot, index) => {
          const oraPrefix = oraSlot.slice(0, 2);
          const impegniOra = appuntamentiDelGiorno.filter(a => (a.ora || '').startsWith(oraPrefix));

          return (
            <div
              key={oraSlot}
              style={{
                display: 'flex',
                borderBottom: index === oreGiornata.length - 1 ? 'none' : '1px solid #e6e6e6',
                minHeight: '54px',
                background: impegniOra.length > 0 ? '#fafafa' : '#fff'
              }}
            >
              {/* Colonna Ora */}
              <div style={{
                width: '85px',
                flexShrink: 0,
                padding: '0.8rem',
                borderRight: '2px solid #111',
                fontFamily: 'monospace',
                fontSize: '0.95rem',
                fontWeight: '600',
                color: '#111',
                background: '#f5f5f5',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'center'
              }}>
                {oraSlot}
              </div>

              {/* Colonna Contenuto fascia oraria */}
              <div style={{ flex: 1, padding: '0.6rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center' }}>
                {impegniOra.length === 0 ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#bbb', fontSize: '0.85rem', fontStyle: 'italic' }}>Fascia libera</span>
                    <button
                      onClick={() => handleNuovo(oraSlot)}
                      style={{
                        padding: '0.25rem 0.65rem',
                        background: 'transparent',
                        color: '#555',
                        border: '1px dashed #bbb',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        fontSize: '0.7rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em'
                      }}
                    >
                      + Aggiungi
                    </button>
                  </div>
                ) : (
                  impegniOra.map(app => {
                    const badge = tipoBadge[app.tipo] || tipoBadge.appuntamento;
                    return (
                      <div
                        key={app.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '0.8rem',
                          padding: '0.7rem 0.9rem',
                          background: '#fff',
                          border: '1px solid #dcdcdc',
                          borderLeft: '4px solid #111',
                          borderRadius: '3px'
                        }}
                      >
                        <div style={{ flex: 1, minWidth: '220px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                            <strong style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>{app.ora}</strong>
                            <span style={{
                              padding: '0.15rem 0.5rem',
                              background: badge.bg,
                              color: badge.color,
                              fontSize: '0.68rem',
                              textTransform: 'uppercase',
                              letterSpacing: '0.06em',
                              borderRadius: '2px',
                              border: '1px solid #111'
                            }}>
                              {badge.label}
                            </span>
                            {app.cliente && <strong style={{ fontSize: '0.95rem' }}>{app.cliente}</strong>}
                            {app.telefono && <span style={{ fontSize: '0.85rem', color: '#555' }}>({app.telefono})</span>}
                          </div>
                          {app.indirizzo && (
                            <div style={{ fontSize: '0.85rem', color: '#444', marginTop: '0.15rem' }}>
                              Indirizzo: {app.indirizzo}
                            </div>
                          )}
                          {app.prodotto && (
                            <div style={{ fontSize: '0.85rem', color: '#333', marginTop: '0.15rem' }}>
                              Modello: <strong>{app.prodotto}</strong>
                            </div>
                          )}
                          {app.note && (
                            <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.15rem' }}>
                              Note: {app.note}
                            </div>
                          )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                          {app.indirizzo && (
                            <button onClick={() => apriGoogleMaps(app.indirizzo)} style={buttonSmallStyle}>Maps</button>
                          )}
                          <button onClick={() => handleModifica(app)} style={buttonSmallStyle}>Modifica</button>
                          <button onClick={() => handleElimina(app.id)} style={buttonSmallDangerStyle}>Elimina</button>
                        </div>
                      </div>
                    );
                  })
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
