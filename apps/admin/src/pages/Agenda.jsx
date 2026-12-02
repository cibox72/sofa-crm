import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Agenda() {
  const [appuntamenti, setAppuntamenti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [dataSelezionata, setDataSelezionata] = useState(new Date().toISOString().split('T')[0]);
  const [modalita, setModalita] = useState('giorno');
  const [idCorrente, setIdCorrente] = useState(null);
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
      fetch(`${API_URL}/api/prodotti`).then(r => r.json())
    ])
      .then(([ag, cli, prod]) => {
        setAppuntamenti(ag || []);
        setClienti(cli || []);
        setProdotti(prod || []);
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

  const handleSelezionaProdotto = (e) => {
    const id = e.target.value;
    const prod = prodotti.find(p => p.id === id);
    if (prod) {
      setForm({
        ...form,
        prodottoId: id,
        prodotto: prod.nome
      });
    } else {
      setForm({ ...form, prodottoId: '' });
    }
  };

  const cambiaGiorno = (delta) => {
    const d = new Date(dataSelezionata + 'T12:00:00');
    d.setDate(d.getDate() + delta);
    setDataSelezionata(d.toISOString().split('T')[0]);
  };

  const vaiAOggi = () => {
    setDataSelezionata(new Date().toISOString().split('T')[0]);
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

  const handleVedi = (app) => {
    setForm({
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
    setIdCorrente(app.id);
    setModalita('vista');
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
      prodottoId: '',
      prodotto: app.prodotto || '',
      note: app.note || '',
      stato: app.stato || 'programmato'
    });
    setIdCorrente(app.id);
    setModalita('form');
    setMessaggio('');
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare definitivamente questo impegno dall\'agenda?')) {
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

    setSaving(true);
    const method = idCorrente ? 'PUT' : 'POST';
    const url = idCorrente
      ? `${API_URL}/api/agenda/${idCorrente}`
      : `${API_URL}/api/agenda`;

    const body = {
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

  const appuntamentiDelGiorno = appuntamenti.filter(a => a.data === dataSelezionata);

  const formattaDataEstesa = (isoDate) => {
    const d = new Date(isoDate + 'T12:00:00');
    return d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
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

  const tipoBadge = {
    appuntamento: { label: 'Appuntamento', bg: '#f5f5f5', color: '#111' },
    consegna: { label: 'Consegna', bg: '#111', color: '#fff' },
    sopralluogo: { label: 'Sopralluogo', bg: '#e3f2fd', color: '#1565c0' },
    produzione: { label: 'Produzione', bg: '#fff3e0', color: '#e65100' }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento agenda...</div>;
  }

  // MODALITA VISTA DETTAGLIO
  if (modalita === 'vista') {
    return (
      <div style={{ maxWidth: '800px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Dettaglio Impegno</h2>
            <p style={{ color: '#666', fontSize: '0.9rem', textTransform: 'capitalize' }}>
              {formattaDataEstesa(form.data)} - Ore {form.ora}
            </p>
          </div>
          <button onClick={() => setModalita('giorno')} style={buttonSecondaryStyle}>Torna all'agenda</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Tipologia</label>
            <div style={inputReadOnlyStyle}>{tipoBadge[form.tipo]?.label || form.tipo}</div>
          </div>
          <div>
            <label style={labelStyle}>Stato</label>
            <div style={inputReadOnlyStyle}>{form.stato}</div>
          </div>
          <div>
            <label style={labelStyle}>Cliente</label>
            <div style={inputReadOnlyStyle}><strong>{form.cliente || '-'}</strong></div>
          </div>
          <div>
            <label style={labelStyle}>Telefono</label>
            <div style={inputReadOnlyStyle}>{form.telefono || '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Indirizzo</label>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <div style={inputReadOnlyStyle}>{form.indirizzo || '-'}</div>
              {form.indirizzo && (
                <button onClick={() => apriMaps(form.indirizzo)} style={buttonSecondaryStyle}>Maps</button>
              )}
            </div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Prodotto / Modello</label>
            <div style={inputReadOnlyStyle}>{form.prodotto || '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Note</label>
            <div style={{ ...inputReadOnlyStyle, minHeight: '60px', whiteSpace: 'pre-wrap' }}>{form.note || '-'}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
          <button onClick={() => setModalita('form')} style={buttonStyle}>Modifica</button>
          <button onClick={() => handleElimina(idCorrente)} style={buttonDangerStyle}>Elimina</button>
        </div>
      </div>
    );
  }

  // MODALITA FORM (Nuovo / Modifica)
  if (modalita === 'form') {
    return (
      <div style={{ maxWidth: '800px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem' }}>
            {idCorrente ? 'Modifica impegno' : 'Nuovo impegno'}
          </h2>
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
              <option value="sopralluogo">Sopralluogo / Misure</option>
              <option value="produzione">Scadenza produzione</option>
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
              <option value="">-- Seleziona un cliente o compila manualmente --</option>
              {clienti.map(c => {
                const nomeVis = c.tipo === 'azienda' ? (c.azienda || c.nome) : `${c.nome} ${c.cognome || ''}`.trim();
                return <option key={c.id} value={c.id}>{nomeVis}</option>;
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
            <label style={labelStyle}>Indirizzo (per consegna / sopralluogo)</label>
            <input type="text" name="indirizzo" value={form.indirizzo} onChange={handleChange} placeholder="Via, CAP, Citta" style={inputStyle} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Richiama modello dal catalogo</label>
            <select value={form.prodottoId} onChange={handleSelezionaProdotto} style={inputStyle}>
              <option value="">-- Seleziona un prodotto o inserisci manualmente --</option>
              {prodotti.map(p => (
                <option key={p.id} value={p.id}>{p.id} - {p.nome}</option>
              ))}
            </select>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Prodotto / Modello</label>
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

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={handleSalva} style={buttonStyle} disabled={saving}>
            {saving ? 'Salvataggio...' : 'Salva'}
          </button>
          <button onClick={() => setModalita(idCorrente ? 'vista' : 'giorno')} style={buttonSecondaryStyle}>Annulla</button>
        </div>
      </div>
    );
  }

  // MODALITA GIORNATA (Agenda cartacea a righe orarie 08:00 - 00:00)
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem', textTransform: 'capitalize' }}>
            {formattaDataEstesa(dataSelezionata)}
          </h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            {appuntamentiDelGiorno.length} {appuntamentiDelGiorno.length === 1 ? 'impegno in programma' : 'impegni in programma'}
          </p>
        </div>
        <button onClick={() => handleNuovo('09:00')} style={buttonStyle}>Nuovo impegno</button>
      </div>

      {/* Barra navigazione giorni */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1rem', background: '#f8f8f8', border: '1px solid #e0e0e0', borderRadius: '4px', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.8rem' }}>
        <div>
          <button onClick={() => cambiaGiorno(-1)} style={buttonSecondaryStyle}>Giorno Prec.</button>
          <button onClick={vaiAOggi} style={buttonSecondaryStyle}>Oggi</button>
          <button onClick={() => cambiaGiorno(1)} style={buttonSecondaryStyle}>Giorno Succ.</button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Vai alla data:</span>
          <input
            type="date"
            value={dataSelezionata}
            onChange={(e) => setDataSelezionata(e.target.value)}
            style={{ padding: '0.45rem 0.6rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.85rem', background: '#fff' }}
          />
        </div>
      </div>

      {messaggio && (
        <div style={{ padding: '0.8rem', background: '#e8f5e9', color: '#2e7d32', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.9rem' }}>
          {messaggio}
        </div>
      )}

      {/* Griglia oraria stile agenda cartacea */}
      <div style={{ border: '1px solid #dcdcdc', background: '#fff', borderRadius: '4px', overflow: 'hidden' }}>
        {oreGiornata.map((oraSlot) => {
          const oraPrefix = oraSlot.slice(0, 2);
          const impegniOra = appuntamentiDelGiorno.filter(a => (a.ora || '').startsWith(oraPrefix));

          return (
            <div
              key={oraSlot}
              style={{
                display: 'flex',
                borderBottom: '1px solid #eaeaea',
                minHeight: '56px',
                background: impegniOra.length > 0 ? '#fcfcfc' : '#fff'
              }}
            >
              <div style={{
                width: '85px',
                padding: '0.8rem',
                borderRight: '2px solid #e0e0e0',
                fontFamily: 'monospace',
                fontSize: '0.9rem',
                fontWeight: '600',
                color: '#444',
                background: '#fafafa',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'center'
              }}>
                {oraSlot}
              </div>

              <div style={{ flex: 1, padding: '0.6rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center' }}>
                {impegniOra.length === 0 ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#ccc', fontSize: '0.8rem' }}>Nessun impegno</span>
                    <button
                      onClick={() => handleNuovo(oraSlot)}
                      style={{
                        background: 'transparent',
                        border: '1px dashed #ccc',
                        color: '#777',
                        padding: '0.2rem 0.6rem',
                        borderRadius: '3px',
                        fontSize: '0.7rem',
                        cursor: 'pointer',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}
                    >
                      + Aggiungi
                    </button>
                  </div>
                ) : (
                  impegniOra.map(imp => (
                    <div
                      key={imp.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.6rem 0.8rem',
                        borderLeft: '4px solid #111',
                        background: '#f4f4f4',
                        borderRadius: '2px',
                        flexWrap: 'wrap',
                        gap: '0.5rem'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                          <strong style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{imp.ora}</strong>
                          <span style={{
                            padding: '0.15rem 0.5rem',
                            background: tipoBadge[imp.tipo]?.bg || '#eee',
                            color: tipoBadge[imp.tipo]?.color || '#111',
                            fontSize: '0.68rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            borderRadius: '2px',
                            border: '1px solid #ddd'
                          }}>
                            {tipoBadge[imp.tipo]?.label || imp.tipo}
                          </span>
                          <strong style={{ fontSize: '0.95rem' }}>{imp.cliente || 'Cliente non specificato'}</strong>
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#555' }}>
                          {imp.prodotto && <span>Modello: {imp.prodotto} </span>}
                          {imp.indirizzo && <span>| Indirizzo: {imp.indirizzo}</span>}
                        </div>
                      </div>

                      <div>
                        {imp.indirizzo && (
                          <button onClick={() => apriMaps(imp.indirizzo)} style={buttonSmallStyle}>Maps</button>
                        )}
                        <button onClick={() => handleVedi(imp)} style={buttonSmallStyle}>Vedi</button>
                        <button onClick={() => handleModifica(imp)} style={buttonSmallStyle}>Modifica</button>
                        <button onClick={() => handleElimina(imp.id)} style={buttonSmallDangerStyle}>Elimina</button>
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
