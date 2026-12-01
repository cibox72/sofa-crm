import React, { useState, useEffect } from 'react';

function Agenda() {
  const [appuntamenti, setAppuntamenti] = useState([]);
  const [dataSelezionata, setDataSelezionata] = useState(new Date().toISOString().split('T')[0]);
  const [messaggio, setMessaggio] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [numeroWhatsAppGiornata, setNumeroWhatsAppGiornata] = useState('');

  const [form, setForm] = useState({
    id: '',
    data: '',
    ora: '09:00',
    tipo: 'appuntamento',
    cliente: '',
    telefono: '',
    prodotto: '',
    note: '',
    stato: 'programmato'
  });

  useEffect(() => {
    const a = localStorage.getItem('agenda_appuntamenti');
    if (a) setAppuntamenti(JSON.parse(a));
  }, []);

  const appuntamentiDelGiorno = appuntamenti
    .filter(a => a.data === dataSelezionata)
    .sort((a, b) => (a.ora || '').localeCompare(b.ora || ''));

  const dataObj = new Date(dataSelezionata + 'T00:00:00');
  const giorniSettimana = ['Domenica', 'Lunedi', 'Martedi', 'Mercoledi', 'Giovedi', 'Venerdi', 'Sabato'];
  const mesi = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
  const nomeGiorno = giorniSettimana[dataObj.getDay()];
  const nomeMese = mesi[dataObj.getMonth()];
  const numeroGiorno = dataObj.getDate();
  const anno = dataObj.getFullYear();

  const vaiAlGiornoPrecedente = () => {
    const d = new Date(dataSelezionata + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    setDataSelezionata(d.toISOString().split('T')[0]);
    setShowForm(false);
  };

  const vaiAlGiornoSuccessivo = () => {
    const d = new Date(dataSelezionata + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    setDataSelezionata(d.toISOString().split('T')[0]);
    setShowForm(false);
  };

  const vaiAdOggi = () => {
    setDataSelezionata(new Date().toISOString().split('T')[0]);
    setShowForm(false);
  };

  const handleSaltaAData = (e) => {
    if (e.target.value) {
      setDataSelezionata(e.target.value);
      setShowForm(false);
    }
  };

  const handleNuovoAppuntamento = () => {
    setForm({
      id: 'APP-' + Date.now().toString().slice(-6),
      data: dataSelezionata,
      ora: '09:00',
      tipo: 'appuntamento',
      cliente: '',
      telefono: '',
      prodotto: '',
      note: '',
      stato: 'programmato'
    });
    setShowForm(true);
  };

  const handleModifica = (app) => {
    setForm({ ...app });
    setShowForm(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSalva = () => {
    if (!form.ora.trim()) {
      setMessaggio('Inserire l\'ora');
      return;
    }

    let aggiornati;
    const esistente = appuntamenti.find(a => a.id === form.id);
    if (esistente) {
      aggiornati = appuntamenti.map(a => a.id === form.id ? form : a);
    } else {
      aggiornati = [...appuntamenti, form];
    }

    setAppuntamenti(aggiornati);
    localStorage.setItem('agenda_appuntamenti', JSON.stringify(aggiornati));
    setMessaggio('Appuntamento salvato');
    setShowForm(false);
    setTimeout(() => setMessaggio(''), 2000);
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare questo appuntamento?')) {
      const aggiornati = appuntamenti.filter(a => a.id !== id);
      setAppuntamenti(aggiornati);
      localStorage.setItem('agenda_appuntamenti', JSON.stringify(aggiornati));
      if (showForm) setShowForm(false);
    }
  };

  const handleCambiaStato = (id, nuovoStato) => {
    const aggiornati = appuntamenti.map(a =>
      a.id === id ? { ...a, stato: nuovoStato } : a
    );
    setAppuntamenti(aggiornati);
    localStorage.setItem('agenda_appuntamenti', JSON.stringify(aggiornati));
  };

  // INVIO GIORNATA VIA WHATSAPP
  const handleInviaGiornataWhatsApp = () => {
    if (!numeroWhatsAppGiornata.trim()) {
      setMessaggio('Inserire un numero di telefono');
      return;
    }

    if (appuntamentiDelGiorno.length === 0) {
      setMessaggio('Nessun appuntamento nella giornata selezionata');
      return;
    }

    const negozio = JSON.parse(localStorage.getItem('negozio_dati') || '{}');
    const nomeNegozio = negozio.nomeAzienda || 'Piero Di Simone Salotti';

    const dataFormattata = `${nomeGiorno} ${numeroGiorno} ${nomeMese} ${anno}`;

    let testoMessaggio = `Appuntamenti del ${dataFormattata}\n\n`;

    appuntamentiDelGiorno.forEach((app, idx) => {
      const tipoLabel = {
        appuntamento: 'Appuntamento',
        consegna: 'Consegna',
        sopralluogo: 'Sopralluogo',
        chiamata: 'Chiamata',
        altro: 'Altro'
      };
      const statoIcon = app.stato === 'completato' ? '[OK]' : app.stato === 'annullato' ? '[X]' : '[ ]';
      testoMessaggio += `${idx + 1}. ${app.ora} ${statoIcon}\n`;
      testoMessaggio += `   ${tipoLabel[app.tipo] || 'Appuntamento'}\n`;
      if (app.cliente) testoMessaggio += `   Cliente: ${app.cliente}\n`;
      if (app.telefono) testoMessaggio += `   Tel: ${app.telefono}\n`;
      if (app.prodotto) testoMessaggio += `   Prodotto: ${app.prodotto}\n`;
      if (app.note) testoMessaggio += `   Note: ${app.note}\n`;
      testoMessaggio += '\n';
    });

    testoMessaggio += `Totale: ${appuntamentiDelGiorno.length} ${appuntamentiDelGiorno.length === 1 ? 'appuntamento' : 'appuntamenti'}\n\n`;
    testoMessaggio += `Cordiali saluti,\n${nomeNegozio}`;

    const numeroPulito = numeroWhatsAppGiornata.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${numeroPulito}?text=${encodeURIComponent(testoMessaggio)}`;
    window.open(url, '_blank');
    setMessaggio('WhatsApp aperto con gli appuntamenti della giornata');
    setTimeout(() => setMessaggio(''), 2500);
  };

  const ore = [];
  for (let i = 8; i <= 22; i++) {
    ore.push(i.toString().padStart(2, '0') + ':00');
  }

  const getAppuntamentoPerOra = (ora) => {
    return appuntamentiDelGiorno.find(a => a.ora && a.ora.startsWith(ora.split(':')[0]));
  };

  const tipoColore = {
    appuntamento: '#1565c0',
    consegna: '#2e7d32',
    sopralluogo: '#e65100',
    chiamata: '#6a1b9a',
    altro: '#666'
  };

  const statoLabel = {
    programmato: 'Programmato',
    completato: 'Completato',
    annullato: 'Annullato'
  };

  const inputStyle = {
    width: '100%',
    padding: '0.6rem',
    border: '1px solid #e0e0e0',
    borderRadius: '3px',
    fontSize: '0.85rem',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    background: '#fff'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#555',
    marginBottom: '0.3rem',
    fontWeight: '500'
  };

  const buttonStyle = {
    padding: '0.6rem 1rem',
    background: '#111',
    color: '#fff',
    border: 'none',
    borderRadius: '3px',
    cursor: 'pointer',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    width: '100%'
  };

  const buttonSecondaryStyle = {
    ...buttonStyle,
    background: '#fff',
    color: '#111',
    border: '1px solid #111'
  };

  const buttonWhatsAppStyle = {
    ...buttonStyle,
    background: '#25D366',
    color: '#fff',
    border: 'none'
  };

  return (
    <div style={{ display: 'flex', gap: '1.5rem', minHeight: 'calc(100vh - 140px)' }}>

      {/* ===== COLONNA SINISTRA: NAVIGAZIONE DATE ===== */}
      <aside style={{ width: '240px', flexShrink: 0, borderRight: '1px solid #e5e5e5', paddingRight: '1.5rem' }}>
        <h3 style={{ fontFamily: 'serif', fontSize: '1.1rem', marginBottom: '1rem', color: '#111' }}>Navigazione</h3>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={labelStyle}>Vai a data</label>
          <input
            type="date"
            value={dataSelezionata}
            onChange={handleSaltaAData}
            style={inputStyle}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <button onClick={vaiAlGiornoPrecedente} style={buttonSecondaryStyle}>Giorno precedente</button>
          <button onClick={vaiAdOggi} style={buttonStyle}>Oggi</button>
          <button onClick={vaiAlGiornoSuccessivo} style={buttonSecondaryStyle}>Giorno successivo</button>
        </div>

        <h4 style={{ fontFamily: 'serif', fontSize: '0.95rem', marginBottom: '0.8rem', color: '#111', borderBottom: '1px solid #e5e5e5', paddingBottom: '0.5rem' }}>
          Appuntamenti del giorno
        </h4>

        {appuntamentiDelGiorno.length === 0 ? (
          <p style={{ fontSize: '0.85rem', color: '#888', fontStyle: 'italic' }}>Nessun appuntamento</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {appuntamentiDelGiorno.map(a => (
              <div
                key={a.id}
                onClick={() => handleModifica(a)}
                style={{
                  padding: '0.7rem',
                  borderLeft: `3px solid ${tipoColore[a.tipo] || '#666'}`,
                  background: '#fafafa',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#f0f0f0'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#fafafa'; }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.85rem', fontWeight: '600', color: '#111' }}>{a.ora}</span>
                  <select
                    value={a.stato}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => handleCambiaStato(a.id, e.target.value)}
                    style={{
                      fontSize: '0.7rem',
                      padding: '0.15rem 0.3rem',
                      border: 'none',
                      borderRadius: '2px',
                      background: a.stato === 'completato' ? '#e8f5e9' : a.stato === 'annullato' ? '#ffebee' : '#fff9c4',
                      color: a.stato === 'completato' ? '#2e7d32' : a.stato === 'annullato' ? '#c62828' : '#f57f17',
                      cursor: 'pointer',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}
                  >
                    <option value="programmato">Programmato</option>
                    <option value="completato">Completato</option>
                    <option value="annullato">Annullato</option>
                  </select>
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: '500', color: '#111' }}>{a.cliente || 'Senza cliente'}</div>
                {a.prodotto && <div style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.2rem' }}>{a.prodotto}</div>}
              </div>
            ))}
          </div>
        )}
      </aside>

      {/* ===== COLONNA CENTRALE: PAGINA AGENDA GIORNALIERA ===== */}
      <main style={{ flex: 1, border: '1px solid #e5e5e5', background: '#fff', padding: '2rem 2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #111', paddingBottom: '1rem', marginBottom: '2rem' }}>
          <div>
            <div style={{ fontSize: '4rem', fontFamily: 'serif', fontWeight: '300', lineHeight: '1', color: '#111' }}>
              {numeroGiorno}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.3rem' }}>
              {nomeGiorno} {numeroGiorno} {nomeMese}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.5rem', fontFamily: 'serif', color: '#c62828', fontWeight: '300' }}>{anno}</div>
            <div style={{ fontSize: '0.75rem', color: '#888', marginTop: '0.3rem' }}>Settimana {getSettimana(dataObj)}</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {ore.map(ora => {
            const app = getAppuntamentoPerOra(ora);
            return (
              <div
                key={ora}
                style={{
                  display: 'flex',
                  borderBottom: '1px solid #e8e8e8',
                  minHeight: '48px',
                  alignItems: 'flex-start'
                }}
              >
                <div style={{
                  width: '60px',
                  flexShrink: 0,
                  fontSize: '0.8rem',
                  color: '#999',
                  fontFamily: 'monospace',
                  paddingTop: '0.5rem',
                  borderRight: '1px solid #e8e8e8',
                  paddingRight: '0.8rem',
                  textAlign: 'right'
                }}>
                  {ora}
                </div>
                <div style={{
                  flex: 1,
                  padding: '0.5rem 1rem',
                  minHeight: '48px',
                  position: 'relative'
                }}>
                  {app && (
                    <div
                      onClick={() => handleModifica(app)}
                      style={{
                        background: tipoColore[app.tipo] ? `${tipoColore[app.tipo]}10` : '#f5f5f5',
                        borderLeft: `3px solid ${tipoColore[app.tipo] || '#666'}`,
                        padding: '0.4rem 0.8rem',
                        borderRadius: '2px',
                        cursor: 'pointer',
                        marginBottom: '0.3rem'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#111' }}>
                          {app.cliente || 'Appuntamento'}
                        </span>
                        <span style={{
                          fontSize: '0.65rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          padding: '0.1rem 0.4rem',
                          borderRadius: '2px',
                          background: app.stato === 'completato' ? '#e8f5e9' : app.stato === 'annullato' ? '#ffebee' : '#fff9c4',
                          color: app.stato === 'completato' ? '#2e7d32' : app.stato === 'annullato' ? '#c62828' : '#f57f17'
                        }}>
                          {statoLabel[app.stato]}
                        </span>
                      </div>
                      {app.prodotto && <div style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.2rem' }}>{app.prodotto}</div>}
                      {app.note && <div style={{ fontSize: '0.75rem', color: '#555', marginTop: '0.2rem', fontStyle: 'italic' }}>{app.note}</div>}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid #e5e5e5' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.5rem' }}>
            {mesi.map((mese, idx) => (
              <div key={mese} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#888', marginBottom: '0.3rem', letterSpacing: '0.05em' }}>{mese}</div>
                <div style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: idx === dataObj.getMonth() ? '#c62828' : '#555', fontWeight: idx === dataObj.getMonth() ? '600' : '400' }}>
                  {idx + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* ===== COLONNA DESTRA: INSERIMENTO + WHATSAPP GIORNATA ===== */}
      <aside style={{ width: '280px', flexShrink: 0, borderLeft: '1px solid #e5e5e5', paddingLeft: '1.5rem' }}>

        {/* SEZIONE INVIO WHATSAPP GIORNATA */}
        <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '4px' }}>
          <h4 style={{ fontFamily: 'serif', fontSize: '0.95rem', color: '#111', margin: '0 0 0.8rem 0' }}>
            Invia giornata via WhatsApp
          </h4>
          <p style={{ fontSize: '0.75rem', color: '#666', margin: '0 0 0.8rem 0' }}>
            Invia tutti gli appuntamenti del {numeroGiorno} {nomeMese} al numero indicato.
          </p>
          <div style={{ marginBottom: '0.8rem' }}>
            <label style={labelStyle}>Numero WhatsApp</label>
            <input
              type="text"
              value={numeroWhatsAppGiornata}
              onChange={(e) => setNumeroWhatsAppGiornata(e.target.value)}
              placeholder="Es. 393331234567"
              style={inputStyle}
            />
          </div>
          <button
            onClick={handleInviaGiornataWhatsApp}
            style={buttonWhatsAppStyle}
            disabled={appuntamentiDelGiorno.length === 0}
          >
            Invia appuntamenti del giorno
          </button>
        </div>

        {/* SEZIONE INSERIMENTO APPUNTAMENTO */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontFamily: 'serif', fontSize: '1.1rem', color: '#111', margin: 0 }}>
            {showForm ? 'Modifica appuntamento' : 'Nuovo appuntamento'}
          </h3>
        </div>

        {!showForm ? (
          <button onClick={handleNuovoAppuntamento} style={buttonStyle}>
            + Nuovo appuntamento
          </button>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <div>
              <label style={labelStyle}>Data</label>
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
            <div>
              <label style={labelStyle}>Prodotto</label>
              <input type="text" name="prodotto" value={form.prodotto} onChange={handleChange} placeholder="Es. Divano Milano 001" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Note</label>
              <textarea name="note" value={form.note} onChange={handleChange} rows="3" placeholder="Dettagli..." style={{ ...inputStyle, resize: 'vertical' }} />
            </div>

            {messaggio && (
              <div style={{
                padding: '0.6rem',
                background: messaggio.includes('salvato') || messaggio.includes('WhatsApp') ? '#e8f5e9' : '#ffebee',
                color: messaggio.includes('salvato') || messaggio.includes('WhatsApp') ? '#2e7d32' : '#c62828',
                borderRadius: '3px',
                fontSize: '0.8rem'
              }}>
                {messaggio}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button onClick={handleSalva} style={buttonStyle}>Salva</button>
              <button onClick={() => { setShowForm(false); setMessaggio(''); }} style={buttonSecondaryStyle}>Annulla</button>
              {appuntamenti.find(a => a.id === form.id) && (
                <button
                  onClick={() => handleElimina(form.id)}
                  style={{ ...buttonSecondaryStyle, color: '#c62828', borderColor: '#c62828' }}
                >
                  Elimina
                </button>
              )}
            </div>
          </div>
        )}

        <div style={{ marginTop: '2rem', padding: '1rem', background: '#f8f8f8', border: '1px solid #e5e5e5', borderRadius: '3px' }}>
          <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#888', margin: '0 0 0.3rem 0' }}>Giorno selezionato</p>
          <p style={{ fontFamily: 'serif', fontSize: '1rem', color: '#111', margin: '0 0 0.3rem 0' }}>
            {nomeGiorno} {numeroGiorno} {nomeMese}
          </p>
          <p style={{ fontSize: '0.85rem', color: '#666', margin: 0 }}>
            {appuntamentiDelGiorno.length} {appuntamentiDelGiorno.length === 1 ? 'appuntamento' : 'appuntamenti'}
          </p>
        </div>
      </aside>
    </div>
  );
}

function getSettimana(data) {
  const d = new Date(Date.UTC(data.getFullYear(), data.getMonth(), data.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

export default Agenda;
