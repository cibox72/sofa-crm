import React, { useState, useEffect } from 'react';

function Quotes() {
  const [preventivi, setPreventivi] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [modalita, setModalita] = useState('lista');
  const [vista, setVista] = useState('attivi');
  const [preventivoCorrente, setPreventivoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [numeroWhatsApp, setNumeroWhatsApp] = useState('');
  const [ricercaArchivio, setRicercaArchivio] = useState('');
  const [filtroAnno, setFiltroAnno] = useState('');

  useEffect(() => {
    const p = localStorage.getItem('preventivi_archivio');
    if (p) setPreventivi(JSON.parse(p));

    const pr = localStorage.getItem('prodotti_catalogo');
    if (pr) setProdotti(JSON.parse(pr));

    const cl = localStorage.getItem('clienti_archivio');
    if (cl) setClienti(JSON.parse(cl));

    const n = localStorage.getItem('negozio_dati');
    if (n) setNegozio(JSON.parse(n));
  }, []);

  const formVuoto = {
    numero: '',
    data: new Date().toISOString().split('T')[0],
    clienteId: '',
    nomeCliente: '',
    telefonoCliente: '',
    emailCliente: '',
    indirizzoCliente: '',
    prodottoId: '',
    nomeProdotto: '',
    descrizione: '',
    misure: '',
    tessuto: '',
    colore: '',
    accessori: '',
    prezzo: '',
    indirizzoConsegna: '',
    note: '',
    stato: 'bozza'
  };

  const [form, setForm] = useState(formVuoto);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const handleSelezionaCliente = (e) => {
    const id = e.target.value;
    const cliente = clienti.find(c => c.id === id);
    if (cliente) {
      setForm({
        ...form,
        clienteId: id,
        nomeCliente: (cliente.nome || '') + ' ' + (cliente.cognome || ''),
        telefonoCliente: cliente.telefono || '',
        emailCliente: cliente.email || '',
        indirizzoCliente: cliente.indirizzo || '',
        indirizzoConsegna: [cliente.indirizzo, cliente.cap, cliente.citta, cliente.provincia].filter(Boolean).join(', ')
      });
    } else {
      setForm({ ...form, clienteId: '', nomeCliente: '', telefonoCliente: '', emailCliente: '', indirizzoCliente: '', indirizzoConsegna: '' });
    }
  };

  const handleSelezionaProdotto = (e) => {
    const id = e.target.value;
    const prodotto = prodotti.find(p => p.id === id);
    if (prodotto) {
      setForm({
        ...form,
        prodottoId: id,
        nomeProdotto: prodotto.nome,
        descrizione: prodotto.descrizione || '',
        misure: prodotto.misure || '',
        tessuto: prodotto.tessuti ? prodotto.tessuti.split(',')[0].trim() : '',
        colore: prodotto.colori ? prodotto.colori.split(',')[0].trim() : '',
        accessori: '',
        prezzo: prodotto.prezzo || ''
      });
    } else {
      setForm({ ...form, prodottoId: '', nomeProdotto: '' });
    }
  };

  const generaNumero = () => {
    const anno = new Date().getFullYear();
    const progressivo = (preventivi.length + 1).toString().padStart(4, '0');
    return `PRE-${anno}-${progressivo}`;
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, numero: generaNumero() });
    setPreventivoCorrente(null);
    setModalita('form');
    setNumeroWhatsApp('');
  };

  const handleModifica = (prev) => {
    setForm(prev);
    setPreventivoCorrente(prev.numero);
    setModalita('form');
    setNumeroWhatsApp('');
  };

  const handleElimina = (numero) => {
    if (window.confirm('Eliminare questo preventivo?')) {
      const aggiornati = preventivi.filter(p => p.numero !== numero);
      setPreventivi(aggiornati);
      localStorage.setItem('preventivi_archivio', JSON.stringify(aggiornati));
    }
  };

  const handleSalva = () => {
    if (!form.nomeCliente.trim()) {
      setMessaggio('Inserire il nome del cliente');
      return;
    }
    if (!form.nomeProdotto.trim()) {
      setMessaggio('Selezionare un prodotto dall\'archivio');
      return;
    }

    let aggiornati;
    if (preventivoCorrente) {
      aggiornati = preventivi.map(p => p.numero === form.numero ? form : p);
    } else {
      aggiornati = [...preventivi, form];
    }

    setPreventivi(aggiornati);
    localStorage.setItem('preventivi_archivio', JSON.stringify(aggiornati));
    setMessaggio('Preventivo salvato correttamente');
    setTimeout(() => {
      setModalita('lista');
      setMessaggio('');
    }, 1500);
  };

  const handleRiapri = (prev) => {
    if (window.confirm('Riaprire questo preventivo? Verra spostato nella lista attivi.')) {
      const aggiornati = preventivi.map(p =>
        p.numero === prev.numero ? { ...p, stato: 'bozza' } : p
      );
      setPreventivi(aggiornati);
      localStorage.setItem('preventivi_archivio', JSON.stringify(aggiornati));
      setMessaggio(`Preventivo ${prev.numero} riaperto`);
      setTimeout(() => {
        setVista('attivi');
        setMessaggio('');
      }, 1500);
    }
  };

  const handleApriMaps = () => {
    if (!form.indirizzoConsegna.trim()) {
      setMessaggio('Inserire l\'indirizzo di consegna prima di aprire Maps');
      return;
    }
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(form.indirizzoConsegna)}`;
    window.open(url, '_blank');
  };

  const handleStampaPDF = (prev) => {
    const nomeNegozio = negozio.nomeAzienda || 'Piero Di Simone Salotti';
    const indirizzo = negozio.indirizzo
      ? `${negozio.indirizzo}, ${negozio.cap || ''} ${negozio.citta || ''} ${negozio.provincia || ''}`.replace(/\s+/g, ' ').trim()
      : 'Via Cimabue 13, Canicatti (AG)';
    const pIva = negozio.pIva || '';
    const telefono = negozio.telefono || '';
    const email = negozio.email || '';
    const logo = negozio.logo || '';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Preventivo ${prev.numero}</title>
        <style>
          @page { size: A4; margin: 2cm; }
          body { font-family: 'Helvetica', 'Arial', sans-serif; color: #111; font-size: 11pt; line-height: 1.5; margin: 0; padding: 0; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 1.5rem; margin-bottom: 2rem; }
          .logo-area { flex: 1; }
          .logo-area img { max-width: 150px; max-height: 80px; }
          .azienda { text-align: right; flex: 1; }
          .azienda h1 { font-family: 'Georgia', serif; font-size: 18pt; margin: 0 0 0.3rem 0; font-weight: normal; }
          .azienda p { margin: 0.1rem 0; font-size: 9pt; color: #555; }
          .titolo { text-align: center; margin: 2rem 0; }
          .titolo h2 { font-family: 'Georgia', serif; font-size: 22pt; font-weight: normal; letter-spacing: 0.1em; text-transform: uppercase; margin: 0; }
          .titolo p { font-size: 10pt; color: #666; margin: 0.3rem 0 0 0; }
          .info-box { display: flex; justify-content: space-between; margin: 2rem 0; padding: 1rem; background: #f8f8f8; border-left: 3px solid #111; }
          .info-box div { flex: 1; }
          .info-box h4 { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.1em; color: #888; margin: 0 0 0.3rem 0; }
          .info-box p { margin: 0; font-size: 10pt; }
          .prodotto { margin: 2rem 0; }
          .prodotto h3 { font-family: 'Georgia', serif; font-size: 14pt; font-weight: normal; border-bottom: 1px solid #111; padding-bottom: 0.5rem; margin-bottom: 1rem; }
          .dettagli { display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem; margin: 1.5rem 0; }
          .dettaglio { padding: 0.5rem 0; border-bottom: 1px dotted #ccc; }
          .dettaglio strong { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.08em; color: #666; display: block; margin-bottom: 0.2rem; }
          .dettaglio span { font-size: 11pt; }
          .descrizione { margin: 1.5rem 0; padding: 1rem; background: #fafafa; border: 1px solid #eee; }
          .descrizione strong { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.08em; color: #666; display: block; margin-bottom: 0.5rem; }
          .consegna-box { margin: 1.5rem 0; padding: 1rem; background: #fff9e6; border: 1px solid #f0c040; border-left: 3px solid #f0a000; }
          .consegna-box strong { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.08em; color: #888; display: block; margin-bottom: 0.5rem; }
          .prezzo-box { text-align: right; margin: 2rem 0; padding: 1.5rem; background: #111; color: #fff; }
          .prezzo-box p { margin: 0.2rem 0; font-size: 10pt; }
          .prezzo-box .totale { font-size: 20pt; font-family: 'Georgia', serif; margin-top: 0.5rem; }
          .note { margin: 2rem 0; padding: 1rem; border: 1px solid #eee; font-size: 9pt; color: #555; }
          .note strong { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.08em; color: #666; display: block; margin-bottom: 0.5rem; }
          .footer { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid #ccc; font-size: 8pt; color: #888; text-align: center; }
          .firma { margin-top: 3rem; display: flex; justify-content: space-between; }
          .firma div { width: 45%; text-align: center; }
          .firma p { font-size: 9pt; color: #666; margin-bottom: 3rem; }
          .firma .linea { border-top: 1px solid #111; padding-top: 0.3rem; font-size: 8pt; text-transform: uppercase; letter-spacing: 0.1em; }
          @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo-area">
            ${logo ? `<img src="${logo}" alt="Logo">` : ''}
          </div>
          <div class="azienda">
            <h1>${nomeNegozio}</h1>
            <p>${indirizzo}</p>
            ${pIva ? `<p>P.IVA: ${pIva}</p>` : ''}
            ${telefono ? `<p>Tel: ${telefono}</p>` : ''}
            ${email ? `<p>${email}</p>` : ''}
          </div>
        </div>

        <div class="titolo">
          <h2>Preventivo</h2>
          <p>N. ${prev.numero} del ${new Date(prev.data).toLocaleDateString('it-IT')}</p>
        </div>

        <div class="info-box">
          <div>
            <h4>Spett.le Cliente</h4>
            <p><strong>${prev.nomeCliente}</strong></p>
            ${prev.indirizzoCliente ? `<p>${prev.indirizzoCliente}</p>` : ''}
            ${prev.telefonoCliente ? `<p>Tel: ${prev.telefonoCliente}</p>` : ''}
            ${prev.emailCliente ? `<p>${prev.emailCliente}</p>` : ''}
          </div>
          <div style="text-align: right;">
            <h4>Validita offerta</h4>
            <p>30 giorni dalla data di emissione</p>
            <h4 style="margin-top: 1rem;">Stato</h4>
            <p>${prev.stato.charAt(0).toUpperCase() + prev.stato.slice(1)}</p>
          </div>
        </div>

        <div class="prodotto">
          <h3>${prev.nomeProdotto}</h3>
          ${prev.prodottoId ? `<p style="font-size: 9pt; color: #888; margin-top: -0.8rem;">Cod. ${prev.prodottoId}</p>` : ''}
        </div>

        <div class="descrizione">
          <strong>Descrizione</strong>
          <p>${prev.descrizione || 'Nessuna descrizione disponibile'}</p>
        </div>

        <div class="dettagli">
          <div class="dettaglio">
            <strong>Misure</strong>
            <span>${prev.misure || '-'}</span>
          </div>
          <div class="dettaglio">
            <strong>Tessuto</strong>
            <span>${prev.tessuto || '-'}</span>
          </div>
          <div class="dettaglio">
            <strong>Colore</strong>
            <span>${prev.colore || '-'}</span>
          </div>
          <div class="dettaglio">
            <strong>Accessori</strong>
            <span>${prev.accessori || '-'}</span>
          </div>
        </div>

        ${prev.indirizzoConsegna ? `
          <div class="consegna-box">
            <strong>Consegnare a</strong>
            <p style="margin: 0; font-size: 11pt;">${prev.indirizzoConsegna}</p>
          </div>
        ` : ''}

        ${prev.note ? `
          <div class="note">
            <strong>Note</strong>
            <p>${prev.note}</p>
          </div>
        ` : ''}

        ${prev.prezzo ? `
          <div class="prezzo-box">
            <p>Totale preventivo</p>
            <p class="totale">Euro ${prev.prezzo}</p>
            <p style="font-size: 8pt; margin-top: 0.5rem;">IVA esclusa</p>
          </div>
        ` : ''}

        <div class="firma">
          <div>
            <p>Il Cliente</p>
            <div class="linea">Firma per accettazione</div>
          </div>
          <div>
            <p>Il Venditore</p>
            <div class="linea">${nomeNegozio}</div>
          </div>
        </div>

        <div class="footer">
          ${nomeNegozio} - ${indirizzo} ${pIva ? '- P.IVA ' + pIva : ''}
        </div>

        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;

    const win = window.open('', '_blank', 'width=900,height=700');
    win.document.write(html);
    win.document.close();
  };

  const handleConvertiContratto = (prev) => {
    const contratti = JSON.parse(localStorage.getItem('contratti_archivio') || '[]');
    const contratto = {
      ...prev,
      numeroContratto: `CON-${new Date().getFullYear()}-${(contratti.length + 1).toString().padStart(4, '0')}`,
      dataContratto: new Date().toISOString().split('T')[0],
      stato: 'convertito'
    };
    contratti.push(contratto);
    localStorage.setItem('contratti_archivio', JSON.stringify(contratti));

    const aggiornati = preventivi.map(p => p.numero === prev.numero ? { ...p, stato: 'convertito' } : p);
    setPreventivi(aggiornati);
    localStorage.setItem('preventivi_archivio', JSON.stringify(aggiornati));
    setMessaggio(`Preventivo convertito in contratto N. ${contratto.numeroContratto}`);
  };

  const handleInviaWhatsApp = (prev) => {
    const numero = numeroWhatsApp || prev.telefonoCliente;
    if (!numero) {
      setMessaggio('Inserire un numero di telefono');
      return;
    }
    const nomeNegozio = negozio.nomeAzienda || 'Piero Di Simone Salotti';
    const testo = `Gentile ${prev.nomeCliente},\n\n` +
      `Le inviamo il preventivo N. ${prev.numero} relativo al prodotto "${prev.nomeProdotto}".\n` +
      `Restiamo a disposizione per eventuali chiarimenti.\n\n` +
      `Cordiali saluti,\n${nomeNegozio}`;
    const numeroPulito = numero.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${numeroPulito}?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const preventiviAttivi = preventivi.filter(p => p.stato === 'bozza' || p.stato === 'inviato');
  const preventiviArchivio = preventivi.filter(p => p.stato === 'accettato' || p.stato === 'convertito');

  const anniDisponibili = [...new Set(preventiviArchivio.map(p => p.data ? p.data.split('-')[0] : null))].filter(Boolean).sort((a, b) => b.localeCompare(a));

  const preventiviArchivioFiltrati = preventiviArchivio.filter(p => {
    const q = ricercaArchivio.toLowerCase();
    const matchRicerca = !ricercaArchivio ||
      (p.nomeCliente || '').toLowerCase().includes(q) ||
      (p.nomeProdotto || '').toLowerCase().includes(q) ||
      (p.numero || '').toLowerCase().includes(q);
    const matchAnno = !filtroAnno || (p.data && p.data.startsWith(filtroAnno));
    return matchRicerca && matchAnno;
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

  const buttonMapsStyle = {
    padding: '0.7rem 1rem',
    background: '#fff',
    color: '#1a73e8',
    border: '1px solid #1a73e8',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    whiteSpace: 'nowrap'
  };

  const buttonTabStyle = (attivo) => ({
    padding: '0.7rem 1.5rem',
    background: attivo ? '#111' : '#fff',
    color: attivo ? '#fff' : '#111',
    border: '1px solid #111',
    cursor: 'pointer',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginRight: '0.5rem'
  });

  const statoLabel = {
    bozza: { bg: '#f5f5f5', color: '#666' },
    inviato: { bg: '#e3f2fd', color: '#1565c0' },
    accettato: { bg: '#e8f5e9', color: '#2e7d32' },
    convertito: { bg: '#fff3e0', color: '#e65100' }
  };

  if (modalita === 'form') {
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
              {preventivoCorrente ? 'Modifica preventivo' : 'Nuovo preventivo'}
            </h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              N. <strong style={{ fontFamily: 'monospace' }}>{form.numero}</strong>
            </p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna alla lista</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Data</label>
            <input type="date" name="data" value={form.data} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Stato</label>
            <select name="stato" value={form.stato} onChange={handleChange} style={inputStyle}>
              <option value="bozza">Bozza</option>
              <option value="inviato">Inviato</option>
              <option value="accettato">Accettato</option>
              <option value="convertito">Convertito in contratto</option>
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Cliente dall'archivio</label>
            <select name="clienteId" value={form.clienteId} onChange={handleSelezionaCliente} style={inputStyle}>
              <option value="">-- Seleziona un cliente --</option>
              {clienti.map(c => (
                <option key={c.id} value={c.id}>{c.id} - {c.nome} {c.cognome}</option>
              ))}
            </select>
            <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.4rem' }}>
              Selezionando un cliente, i campi sottostanti verranno pre-compilati. Potrai modificarli liberamente.
            </p>
          </div>
          <div>
            <label style={labelStyle}>Nome cliente *</label>
            <input type="text" name="nomeCliente" value={form.nomeCliente} onChange={handleChange} placeholder="Es. Mario Rossi" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Telefono cliente</label>
            <input type="text" name="telefonoCliente" value={form.telefonoCliente} onChange={handleChange} placeholder="Es. 393331234567" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Email cliente</label>
            <input type="email" name="emailCliente" value={form.emailCliente} onChange={handleChange} placeholder="Es. mario@email.it" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Indirizzo cliente</label>
            <input type="text" name="indirizzoCliente" value={form.indirizzoCliente} onChange={handleChange} placeholder="Es. Via Roma 123" style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Prodotto dall'archivio *</label>
            <select name="prodottoId" value={form.prodottoId} onChange={handleSelezionaProdotto} style={inputStyle}>
              <option value="">-- Seleziona un prodotto --</option>
              {prodotti.map(p => (
                <option key={p.id} value={p.id}>{p.id} - {p.nome}</option>
              ))}
            </select>
            <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.4rem' }}>
              Selezionando un prodotto, i campi sottostanti verranno pre-compilati con i dati dell'archivio. Potrai modificarli liberamente.
            </p>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Nome prodotto</label>
            <input type="text" name="nomeProdotto" value={form.nomeProdotto} onChange={handleChange} style={{ ...inputStyle, background: '#f8f8f8' }} readOnly />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione</label>
            <textarea name="descrizione" value={form.descrizione} onChange={handleChange} rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div>
            <label style={labelStyle}>Misure</label>
            <input type="text" name="misure" value={form.misure} onChange={handleChange} placeholder="Es. L 220 x P 90 x H 85 cm" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Prezzo (Euro)</label>
            <input type="text" name="prezzo" value={form.prezzo} onChange={handleChange} placeholder="Es. 2.450,00" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Tessuto scelto</label>
            <input type="text" name="tessuto" value={form.tessuto} onChange={handleChange} placeholder="Es. Velluto" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Colore scelto</label>
            <input type="text" name="colore" value={form.colore} onChange={handleChange} placeholder="Es. Grigio antracite" style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Accessori</label>
            <input type="text" name="accessori" value={form.accessori} onChange={handleChange} placeholder="Es. Cuscini decorativi, piedi in noce" style={inputStyle} />
          </div>

          {/* SEZIONE CONSEGNARE A + MAPS */}
          <div style={{ gridColumn: '1 / -1', padding: '1.2rem', background: '#fff9e6', border: '1px solid #f0c040', borderRadius: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
              <label style={{ ...labelStyle, margin: 0, color: '#886000', fontWeight: '600' }}>Consegnare a questo indirizzo</label>
              <button
                onClick={handleApriMaps}
                style={buttonMapsStyle}
                title="Apri Google Maps con questo indirizzo"
              >
                📍 Apri Maps
              </button>
            </div>
            <textarea
              name="indirizzoConsegna"
              value={form.indirizzoConsegna}
              onChange={handleChange}
              rows="2"
              placeholder="Es. Via Roma 123, 92024 Canicatti (AG)"
              style={{ ...inputStyle, resize: 'vertical', background: '#fff' }}
            />
            <p style={{ fontSize: '0.75rem', color: '#886000', margin: '0.4rem 0 0 0' }}>
              Inserisci l'indirizzo completo di consegna. Il tasto "Apri Maps" apre Google Maps con questo indirizzo.
            </p>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Note</label>
            <textarea name="note" value={form.note} onChange={handleChange} rows="3" placeholder="Note aggiuntive..." style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
        </div>

        {messaggio && (
          <div style={{
            padding: '0.8rem',
            background: messaggio.includes('correttamente') || messaggio.includes('convertito') || messaggio.includes('Maps') ? '#e8f5e9' : '#ffebee',
            color: messaggio.includes('correttamente') || messaggio.includes('convertito') || messaggio.includes('Maps') ? '#2e7d32' : '#c62828',
            borderRadius: '4px',
            marginBottom: '1rem',
            fontSize: '0.9rem'
          }}>
            {messaggio}
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <button onClick={handleSalva} style={buttonStyle}>Salva preventivo</button>
          <button onClick={() => handleStampaPDF(form)} style={buttonSecondaryStyle}>Anteprima PDF</button>
          <button onClick={() => handleInviaWhatsApp(form)} style={buttonSecondaryStyle}>Invia WhatsApp</button>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Annulla</button>
        </div>

        <div style={{ marginTop: '2rem', padding: '1rem', background: '#f8f8f8', border: '1px solid #e0e0e0', borderRadius: '4px' }}>
          <p style={{ fontSize: '0.8rem', color: '#666', margin: 0 }}>
            Per inviare il PDF via WhatsApp: clicca "Anteprima PDF", nella finestra di stampa scegli "Salva come PDF", poi usa il pulsante "Invia WhatsApp" per aprire la chat con il cliente e allegare il file.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Preventivi</h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            {preventiviAttivi.length} attivi / {preventiviArchivio.length} in archivio
          </p>
        </div>
        <button onClick={handleNuovo} style={buttonStyle}>Nuovo preventivo</button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '1px solid #e5e5e5', paddingBottom: '0' }}>
        <button onClick={() => setVista('attivi')} style={buttonTabStyle(vista === 'attivi')}>
          Preventivi attivi ({preventiviAttivi.length})
        </button>
        <button onClick={() => setVista('archivio')} style={buttonTabStyle(vista === 'archivio')}>
          Archivio ({preventiviArchivio.length})
        </button>
      </div>

      {messaggio && (
        <div style={{
          padding: '0.8rem',
          background: messaggio.includes('correttamente') || messaggio.includes('convertito') || messaggio.includes('riaperto') ? '#e8f5e9' : '#ffebee',
          color: messaggio.includes('correttamente') || messaggio.includes('convertito') || messaggio.includes('riaperto') ? '#2e7d32' : '#c62828',
          borderRadius: '4px',
          marginBottom: '1rem',
          fontSize: '0.9rem'
        }}>
          {messaggio}
        </div>
      )}

      {vista === 'attivi' && (
        <div>
          {preventiviAttivi.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
              Nessun preventivo attivo. Clicca "Nuovo preventivo" per iniziare.
            </div>
          ) : (
            <div style={{ border: '1px solid #e5e5e5' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8f8f8', borderBottom: '1px solid #e5e5e5' }}>
                    <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Numero</th>
                    <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Data</th>
                    <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Cliente</th>
                    <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Prodotto</th>
                    <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Prezzo</th>
                    <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Stato</th>
                    <th style={{ padding: '0.8rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Azioni</th>
                  </tr>
                </thead>
                <tbody>
                  {preventiviAttivi.map(p => (
                    <tr key={p.numero} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{p.numero}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{new Date(p.data).toLocaleDateString('it-IT')}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{p.nomeCliente}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.nomeProdotto}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.prezzo ? `Euro ${p.prezzo}` : '-'}</td>
                      <td style={{ padding: '0.8rem' }}>
                        <span style={{
                          padding: '0.2rem 0.6rem',
                          background: statoLabel[p.stato]?.bg || '#f5f5f5',
                          color: statoLabel[p.stato]?.color || '#666',
                          fontSize: '0.75rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          borderRadius: '3px'
                        }}>
                          {p.stato}
                        </span>
                      </td>
                      <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                        <button onClick={() => handleModifica(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Modifica</button>
                        <button onClick={() => handleStampaPDF(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>PDF</button>
                        <button onClick={() => handleConvertiContratto(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Contratto</button>
                        <button onClick={() => handleElimina(p.numero)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem', color: '#c62828', borderColor: '#c62828' }}>Elimina</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {vista === 'archivio' && (
        <div>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <input type="text" value={ricercaArchivio} onChange={(e) => setRicercaArchivio(e.target.value)} placeholder="Cerca per cliente, prodotto o numero..." style={{ ...inputStyle, maxWidth: '350px' }} />
            <select value={filtroAnno} onChange={(e) => setFiltroAnno(e.target.value)} style={{ ...inputStyle, maxWidth: '150px' }}>
              <option value="">Tutti gli anni</option>
              {anniDisponibili.map(anno => (<option key={anno} value={anno}>{anno}</option>))}
            </select>
            {(ricercaArchivio || filtroAnno) && (
              <button onClick={() => { setRicercaArchivio(''); setFiltroAnno(''); }} style={{ ...buttonSecondaryStyle, padding: '0.5rem 1rem', fontSize: '0.75rem' }}>Resetta filtri</button>
            )}
          </div>

          {preventiviArchivioFiltrati.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
              {preventiviArchivio.length === 0 ? 'Nessun preventivo in archivio.' : 'Nessun risultato per i filtri selezionati.'}
            </div>
          ) : (
            <div style={{ border: '1px solid #e5e5e5' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8f8f8', borderBottom: '1px solid #e5e5e5' }}>
                    <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Numero</th>
                    <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Data</th>
                    <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Cliente</th>
                    <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Prodotto</th>
                    <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Prezzo</th>
                    <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Stato</th>
                    <th style={{ padding: '0.8rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Azioni</th>
                  </tr>
                </thead>
                <tbody>
                  {preventiviArchivioFiltrati.map(p => (
                    <tr key={p.numero} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{p.numero}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{new Date(p.data).toLocaleDateString('it-IT')}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{p.nomeCliente}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.nomeProdotto}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.prezzo ? `Euro ${p.prezzo}` : '-'}</td>
                      <td style={{ padding: '0.8rem' }}>
                        <span style={{ padding: '0.2rem 0.6rem', background: statoLabel[p.stato]?.bg || '#f5f5f5', color: statoLabel[p.stato]?.color || '#666', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderRadius: '3px' }}>
                          {p.stato}
                        </span>
                      </td>
                      <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                        <button onClick={() => handleModifica(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Vedi</button>
                        <button onClick={() => handleStampaPDF(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>PDF</button>
                        {p.stato === 'accettato' && (<button onClick={() => handleConvertiContratto(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Contratto</button>)}
                        <button onClick={() => handleRiapri(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Riapri</button>
                        <button onClick={() => handleElimina(p.numero)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem', color: '#c62828', borderColor: '#c62828' }}>Elimina</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Quotes;
