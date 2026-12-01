import React, { useState, useEffect } from 'react';

function Contracts() {
  const [contratti, setContratti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [modalita, setModalita] = useState('lista');
  const [vista, setVista] = useState('attivi');
  const [contrattoCorrente, setContrattoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [ricercaArchivio, setRicercaArchivio] = useState('');
  const [filtroAnno, setFiltroAnno] = useState('');

  useEffect(() => {
    const c = localStorage.getItem('contratti_archivio');
    if (c) setContratti(JSON.parse(c));

    const cl = localStorage.getItem('clienti_archivio');
    if (cl) setClienti(JSON.parse(cl));

    const pr = localStorage.getItem('prodotti_catalogo');
    if (pr) setProdotti(JSON.parse(pr));

    const n = localStorage.getItem('negozio_dati');
    if (n) setNegozio(JSON.parse(n));
  }, []);

  const formVuoto = {
    numeroContratto: '',
    dataContratto: new Date().toISOString().split('T')[0],
    clienteId: '',
    nomeCliente: '',
    telefonoCliente: '',
    emailCliente: '',
    indirizzoCliente: '',
    nomeProdotto: '',
    prodottoId: '',
    descrizione: '',
    misure: '',
    tessuto: '',
    colore: '',
    accessori: '',
    prezzo: '',
    indirizzoConsegna: '',
    dataConsegna: '',
    condizioniPagamento: '30% all\'ordine, 70% alla consegna',
    garanzia: '24 mesi su struttura e meccanismi, 12 mesi su rivestimento',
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

  const handleNuovo = () => {
    const anno = new Date().getFullYear();
    const progressivo = (contratti.length + 1).toString().padStart(4, '0');
    setForm({ ...formVuoto, numeroContratto: `CON-${anno}-${progressivo}` });
    setContrattoCorrente(null);
    setModalita('form');
  };

  const handleModifica = (contr) => {
    setForm(contr);
    setContrattoCorrente(contr.numeroContratto);
    setModalita('form');
  };

  const handleElimina = (numero) => {
    if (window.confirm('Eliminare questo contratto?')) {
      const aggiornati = contratti.filter(c => c.numeroContratto !== numero);
      setContratti(aggiornati);
      localStorage.setItem('contratti_archivio', JSON.stringify(aggiornati));
    }
  };

  const handleSalva = () => {
    if (!form.nomeCliente.trim()) {
      setMessaggio('Inserire il nome del cliente');
      return;
    }
    if (!form.nomeProdotto.trim()) {
      setMessaggio('Inserire il nome del prodotto');
      return;
    }

    let aggiornati;
    if (contrattoCorrente) {
      aggiornati = contratti.map(c => c.numeroContratto === form.numeroContratto ? form : c);
    } else {
      aggiornati = [...contratti, form];
    }

    setContratti(aggiornati);
    localStorage.setItem('contratti_archivio', JSON.stringify(aggiornati));
    setMessaggio('Contratto salvato correttamente');
    setTimeout(() => {
      setModalita('lista');
      setMessaggio('');
    }, 1500);
  };

  const handleRiapri = (contr) => {
    if (window.confirm('Riaprire questo contratto? Verra spostato nella lista attivi.')) {
      const aggiornati = contratti.map(c =>
        c.numeroContratto === contr.numeroContratto ? { ...c, stato: 'bozza' } : c
      );
      setContratti(aggiornati);
      localStorage.setItem('contratti_archivio', JSON.stringify(aggiornati));
      setMessaggio(`Contratto ${contr.numeroContratto} riaperto`);
      setTimeout(() => {
        setVista('attivi');
        setMessaggio('');
      }, 1500);
    }
  };

  const handleCambiaStato = (numero, nuovoStato) => {
    const aggiornati = contratti.map(c =>
      c.numeroContratto === numero ? { ...c, stato: nuovoStato } : c
    );
    setContratti(aggiornati);
    localStorage.setItem('contratti_archivio', JSON.stringify(aggiornati));
  };

  const handleApriMaps = () => {
    if (!form.indirizzoConsegna.trim()) {
      setMessaggio('Inserire l\'indirizzo di consegna prima di aprire Maps');
      return;
    }
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(form.indirizzoConsegna)}`;
    window.open(url, '_blank');
  };

  const handleStampaPDF = (contr) => {
    const nomeNegozio = negozio.nomeAzienda || 'Piero Di Simone Salotti';
    const indirizzo = negozio.indirizzo
      ? `${negozio.indirizzo}, ${negozio.cap || ''} ${negozio.citta || ''} ${negozio.provincia || ''}`.replace(/\s+/g, ' ').trim()
      : 'Via Cimabue 13, Canicatti (AG)';
    const pIva = negozio.pIva || '';
    const cf = negozio.codiceFiscale || '';
    const telefono = negozio.telefono || '';
    const email = negozio.email || '';
    const iban = negozio.iban || '';
    const banca = negozio.banca || '';
    const intestatario = negozio.intestatarioConto || nomeNegozio;
    const logo = negozio.logo || '';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Contratto ${contr.numeroContratto}</title>
        <style>
          @page { size: A4; margin: 2cm; }
          body { font-family: 'Helvetica', 'Arial', sans-serif; color: #111; font-size: 11pt; line-height: 1.5; margin: 0; padding: 0; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 1.5rem; margin-bottom: 2rem; }
          .logo-area { flex: 1; }
          .logo-area img { max-width: 150px; max-height: 80px; }
          .azienda { text-align: right; flex: 1; }
          .azienda h1 { font-family: 'Georgia', serif; font-size: 18pt; margin: 0 0 0.3rem 0; font-weight: normal; }
          .azienda p { margin: 0.1rem 0; font-size: 9pt; color: #555; }
          .titolo { text-align: center; margin: 2rem 0; border-bottom: 1px solid #eee; padding-bottom: 1rem; }
          .titolo h2 { font-family: 'Georgia', serif; font-size: 24pt; font-weight: normal; letter-spacing: 0.15em; text-transform: uppercase; margin: 0; }
          .titolo p { font-size: 10pt; color: #666; margin: 0.3rem 0 0 0; }
          .parti { display: flex; justify-content: space-between; margin: 2rem 0; gap: 2rem; }
          .parte { flex: 1; padding: 1rem; background: #f8f8f8; border-left: 3px solid #111; }
          .parte h4 { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.1em; color: #888; margin: 0 0 0.5rem 0; }
          .parte p { margin: 0.2rem 0; font-size: 10pt; }
          .oggetto { margin: 2rem 0; }
          .oggetto h3 { font-family: 'Georgia', serif; font-size: 14pt; font-weight: normal; border-bottom: 1px solid #111; padding-bottom: 0.5rem; margin-bottom: 1rem; }
          .dettagli { display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem; margin: 1.5rem 0; }
          .dettaglio { padding: 0.5rem 0; border-bottom: 1px dotted #ccc; }
          .dettaglio strong { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.08em; color: #666; display: block; margin-bottom: 0.2rem; }
          .dettaglio span { font-size: 11pt; }
          .descrizione { margin: 1.5rem 0; padding: 1rem; background: #fafafa; border: 1px solid #eee; }
          .descrizione strong { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.08em; color: #666; display: block; margin-bottom: 0.5rem; }
          .consegna-box { margin: 1.5rem 0; padding: 1rem; background: #fff9e6; border: 1px solid #f0c040; border-left: 3px solid #f0a000; }
          .consegna-box strong { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.08em; color: #886000; display: block; margin-bottom: 0.5rem; }
          .condizioni { margin: 2rem 0; }
          .condizione { margin-bottom: 1.5rem; }
          .condizione h4 { font-size: 9pt; text-transform: uppercase; letter-spacing: 0.1em; color: #111; margin: 0 0 0.3rem 0; border-bottom: 1px solid #ddd; padding-bottom: 0.2rem; }
          .condizione p { margin: 0; font-size: 10pt; }
          .prezzo-box { text-align: right; margin: 2rem 0; padding: 1.5rem; background: #111; color: #fff; }
          .prezzo-box p { margin: 0.2rem 0; font-size: 10pt; }
          .prezzo-box .totale { font-size: 22pt; font-family: 'Georgia', serif; margin-top: 0.5rem; }
          .pagamento-box { margin: 2rem 0; padding: 1rem; border: 1px solid #111; background: #fff; }
          .pagamento-box h4 { font-size: 9pt; text-transform: uppercase; letter-spacing: 0.1em; margin: 0 0 0.5rem 0; }
          .pagamento-box p { margin: 0; font-size: 11pt; font-weight: bold; }
          .firma { margin-top: 4rem; display: flex; justify-content: space-between; gap: 2rem; }
          .firma div { flex: 1; text-align: center; }
          .firma p { font-size: 9pt; color: #666; margin-bottom: 4rem; }
          .firma .linea { border-top: 1px solid #111; padding-top: 0.3rem; font-size: 8pt; text-transform: uppercase; letter-spacing: 0.1em; }
          .footer { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid #ccc; font-size: 8pt; color: #888; text-align: center; }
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
            ${pIva ? `<p>P.IVA: ${pIva} ${cf ? '- C.F.: ' + cf : ''}</p>` : ''}
            ${telefono ? `<p>Tel: ${telefono}</p>` : ''}
            ${email ? `<p>${email}</p>` : ''}
          </div>
        </div>

        <div class="titolo">
          <h2>Contratto di Vendita</h2>
          <p>N. ${contr.numeroContratto} del ${new Date(contr.dataContratto).toLocaleDateString('it-IT')}</p>
        </div>

        <div class="parti">
          <div class="parte">
            <h4>Il Venditore</h4>
            <p><strong>${nomeNegozio}</strong></p>
            <p>${indirizzo}</p>
            ${pIva ? `<p>P.IVA: ${pIva}</p>` : ''}
          </div>
          <div class="parte">
            <h4>Il Cliente</h4>
            <p><strong>${contr.nomeCliente}</strong></p>
            ${contr.indirizzoCliente ? `<p>${contr.indirizzoCliente}</p>` : ''}
            ${contr.telefonoCliente ? `<p>Tel: ${contr.telefonoCliente}</p>` : ''}
            ${contr.emailCliente ? `<p>${contr.emailCliente}</p>` : ''}
          </div>
        </div>

        <div class="oggetto">
          <h3>Oggetto del contratto</h3>
          <p style="font-size: 12pt; margin: 0.5rem 0;">Il Venditore cede al Cliente il seguente prodotto:</p>
        </div>

        <div style="margin: 1.5rem 0;">
          <h4 style="font-family: 'Georgia', serif; font-size: 14pt; font-weight: normal; margin: 0 0 0.5rem 0;">${contr.nomeProdotto}</h4>
          ${contr.prodottoId ? `<p style="font-size: 9pt; color: #888; margin: 0;">Cod. ${contr.prodottoId}</p>` : ''}
        </div>

        <div class="descrizione">
          <strong>Descrizione tecnica</strong>
          <p style="margin: 0;">${contr.descrizione || 'Nessuna descrizione disponibile'}</p>
        </div>

        <div class="dettagli">
          <div class="dettaglio">
            <strong>Misure</strong>
            <span>${contr.misure || '-'}</span>
          </div>
          <div class="dettaglio">
            <strong>Tessuto</strong>
            <span>${contr.tessuto || '-'}</span>
          </div>
          <div class="dettaglio">
            <strong>Colore</strong>
            <span>${contr.colore || '-'}</span>
          </div>
          <div class="dettaglio">
            <strong>Accessori</strong>
            <span>${contr.accessori || '-'}</span>
          </div>
        </div>

        ${contr.indirizzoConsegna ? `
          <div class="consegna-box">
            <strong>Consegnare a</strong>
            <p style="margin: 0; font-size: 11pt;">${contr.indirizzoConsegna}</p>
          </div>
        ` : ''}

        <div class="condizioni">
          <div class="condizione">
            <h4>Tempi di consegna</h4>
            <p>La consegna del prodotto avverra entro il <strong>${contr.dataConsegna ? new Date(contr.dataConsegna).toLocaleDateString('it-IT') : '___/___/______'}</strong>, all'indirizzo indicato, salvo cause di forza maggiore.</p>
          </div>
          <div class="condizione">
            <h4>Garanzia</h4>
            <p>${contr.garanzia || 'Garanzia standard di legge.'}</p>
          </div>
          ${contr.note ? `
          <div class="condizione">
            <h4>Note aggiuntive</h4>
            <p>${contr.note}</p>
          </div>
          ` : ''}
        </div>

        ${contr.prezzo ? `
          <div class="prezzo-box">
            <p>Corrispettivo totale concordato</p>
            <p class="totale">Euro ${contr.prezzo}</p>
            <p style="font-size: 8pt; margin-top: 0.5rem;">IVA esclusa / inclusa secondo regime fiscale</p>
          </div>
        ` : ''}

        <div class="pagamento-box">
          <h4>Condizioni di pagamento</h4>
          <p>${contr.condizioniPagamento}</p>
          ${iban ? `
            <p style="font-size: 9pt; margin-top: 0.5rem; font-weight: normal; color: #555;">
              Coordinate bancarie: ${banca}<br>
              IBAN: ${iban}<br>
              Intestato a: ${intestatario}
            </p>
          ` : ''}
        </div>

        <div class="firma">
          <div>
            <p>Il Cliente (per accettazione)</p>
            <div class="linea">Firma leggibile</div>
          </div>
          <div>
            <p>Il Venditore</p>
            <div class="linea">${nomeNegozio}</div>
          </div>
        </div>

        <div class="footer">
          ${nomeNegozio} - ${indirizzo} ${pIva ? '- P.IVA ' + pIva : ''} - Documento generato digitalmente
        </div>

        <script>
          window.onload = function() { setTimeout(function() { window.print(); }, 500); }
        </script>
      </body>
      </html>
    `;

    const win = window.open('', '_blank', 'width=900,height=700');
    win.document.write(html);
    win.document.close();
  };

  const contrattiAttivi = contratti.filter(c => c.stato === 'bozza');
  const contrattiArchivio = contratti.filter(c => c.stato !== 'bozza');

  const anniDisponibili = [...new Set(contrattiArchivio.map(c => c.dataContratto ? c.dataContratto.split('-')[0] : null))].filter(Boolean).sort((a, b) => b.localeCompare(a));

  const contrattiArchivioFiltrati = contrattiArchivio.filter(c => {
    const q = ricercaArchivio.toLowerCase();
    const matchRicerca = !ricercaArchivio ||
      (c.nomeCliente || '').toLowerCase().includes(q) ||
      (c.nomeProdotto || '').toLowerCase().includes(q) ||
      (c.numeroContratto || '').toLowerCase().includes(q);
    const matchAnno = !filtroAnno || (c.dataContratto && c.dataContratto.startsWith(filtroAnno));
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
    firmato: { bg: '#e8f5e9', color: '#2e7d32' },
    completato: { bg: '#e3f2fd', color: '#1565c0' },
    annullato: { bg: '#ffebee', color: '#c62828' }
  };

  if (modalita === 'form') {
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
              {contrattoCorrente ? 'Modifica contratto' : 'Nuovo contratto'}
            </h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              N. <strong style={{ fontFamily: 'monospace' }}>{form.numeroContratto}</strong>
            </p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna alla lista</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Data contratto</label>
            <input type="date" name="dataContratto" value={form.dataContratto} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Stato</label>
            <select name="stato" value={form.stato} onChange={handleChange} style={inputStyle}>
              <option value="bozza">Bozza</option>
              <option value="firmato">Firmato</option>
              <option value="completato">Completato</option>
              <option value="annullato">Annullato</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Data consegna prevista</label>
            <input type="date" name="dataConsegna" value={form.dataConsegna} onChange={handleChange} style={inputStyle} />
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
            <label style={labelStyle}>Prodotto dall'archivio</label>
            <select name="prodottoId" value={form.prodottoId} onChange={handleSelezionaProdotto} style={inputStyle}>
              <option value="">-- Seleziona un prodotto --</option>
              {prodotti.map(p => (
                <option key={p.id} value={p.id}>{p.id} - {p.nome}</option>
              ))}
            </select>
            <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.4rem' }}>
              Selezionando un prodotto, i campi sottostanti verranno pre-compilati. Potrai modificarli liberamente.
            </p>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Nome prodotto *</label>
            <input type="text" name="nomeProdotto" value={form.nomeProdotto} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione tecnica</label>
            <textarea name="descrizione" value={form.descrizione} onChange={handleChange} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div>
            <label style={labelStyle}>Misure</label>
            <input type="text" name="misure" value={form.misure} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Prezzo finale (Euro)</label>
            <input type="text" name="prezzo" value={form.prezzo} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Tessuto scelto</label>
            <input type="text" name="tessuto" value={form.tessuto} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Colore scelto</label>
            <input type="text" name="colore" value={form.colore} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Accessori</label>
            <input type="text" name="accessori" value={form.accessori} onChange={handleChange} style={inputStyle} />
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
            <label style={labelStyle}>Condizioni di pagamento</label>
            <input type="text" name="condizioniPagamento" value={form.condizioniPagamento} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Garanzia</label>
            <input type="text" name="garanzia" value={form.garanzia} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Note aggiuntive</label>
            <textarea name="note" value={form.note} onChange={handleChange} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
        </div>

        {messaggio && (
          <div style={{
            padding: '0.8rem',
            background: messaggio.includes('correttamente') || messaggio.includes('riaperto') || messaggio.includes('Maps') ? '#e8f5e9' : '#ffebee',
            color: messaggio.includes('correttamente') || messaggio.includes('riaperto') || messaggio.includes('Maps') ? '#2e7d32' : '#c62828',
            borderRadius: '4px',
            marginBottom: '1rem',
            fontSize: '0.9rem'
          }}>
            {messaggio}
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button onClick={handleSalva} style={buttonStyle}>Salva contratto</button>
          <button onClick={() => handleStampaPDF(form)} style={buttonSecondaryStyle}>Anteprima PDF</button>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Annulla</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Contratti</h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            {contrattiAttivi.length} attivi / {contrattiArchivio.length} in archivio
          </p>
        </div>
        <button onClick={handleNuovo} style={buttonStyle}>Nuovo contratto</button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '1px solid #e5e5e5', paddingBottom: '0' }}>
        <button onClick={() => setVista('attivi')} style={buttonTabStyle(vista === 'attivi')}>
          Contratti attivi ({contrattiAttivi.length})
        </button>
        <button onClick={() => setVista('archivio')} style={buttonTabStyle(vista === 'archivio')}>
          Archivio ({contrattiArchivio.length})
        </button>
      </div>

      {messaggio && (
        <div style={{
          padding: '0.8rem',
          background: messaggio.includes('correttamente') || messaggio.includes('riaperto') ? '#e8f5e9' : '#ffebee',
          color: messaggio.includes('correttamente') || messaggio.includes('riaperto') ? '#2e7d32' : '#c62828',
          borderRadius: '4px',
          marginBottom: '1rem',
          fontSize: '0.9rem'
        }}>
          {messaggio}
        </div>
      )}

      {vista === 'attivi' && (
        <div>
          {contrattiAttivi.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
              Nessun contratto attivo. I preventivi accettati appariranno qui dopo la conversione.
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
                  {contrattiAttivi.map(c => (
                    <tr key={c.numeroContratto} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{c.numeroContratto}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{new Date(c.dataContratto).toLocaleDateString('it-IT')}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{c.nomeCliente}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.nomeProdotto}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.prezzo ? `Euro ${c.prezzo}` : '-'}</td>
                      <td style={{ padding: '0.8rem' }}>
                        <select
                          value={c.stato}
                          onChange={(e) => handleCambiaStato(c.numeroContratto, e.target.value)}
                          style={{
                            padding: '0.3rem 0.5rem',
                            background: statoLabel[c.stato]?.bg || '#f5f5f5',
                            color: statoLabel[c.stato]?.color || '#666',
                            border: 'none',
                            borderRadius: '3px',
                            fontSize: '0.75rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="bozza">Bozza</option>
                          <option value="firmato">Firmato</option>
                          <option value="completato">Completato</option>
                          <option value="annullato">Annullato</option>
                        </select>
                      </td>
                      <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                        <button onClick={() => handleModifica(c)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Modifica</button>
                        <button onClick={() => handleStampaPDF(c)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>PDF</button>
                        <button onClick={() => handleElimina(c.numeroContratto)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem', color: '#c62828', borderColor: '#c62828' }}>Elimina</button>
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

          {contrattiArchivioFiltrati.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
              {contrattiArchivio.length === 0 ? 'Nessun contratto in archivio.' : 'Nessun risultato per i filtri selezionati.'}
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
                  {contrattiArchivioFiltrati.map(c => (
                    <tr key={c.numeroContratto} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{c.numeroContratto}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{new Date(c.dataContratto).toLocaleDateString('it-IT')}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{c.nomeCliente}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.nomeProdotto}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.prezzo ? `Euro ${c.prezzo}` : '-'}</td>
                      <td style={{ padding: '0.8rem' }}>
                        <span style={{ padding: '0.2rem 0.6rem', background: statoLabel[c.stato]?.bg || '#f5f5f5', color: statoLabel[c.stato]?.color || '#666', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderRadius: '3px' }}>
                          {c.stato}
                        </span>
                      </td>
                      <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                        <button onClick={() => handleModifica(c)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Vedi</button>
                        <button onClick={() => handleStampaPDF(c)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>PDF</button>
                        <button onClick={() => handleRiapri(c)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Riapri</button>
                        <button onClick={() => handleElimina(c.numeroContratto)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem', color: '#c62828', borderColor: '#c62828' }}>Elimina</button>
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

export default Contracts;
