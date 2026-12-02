import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Contracts() {
  const [contratti, setContratti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [modalita, setModalita] = useState('lista');
  const [contrattoCorrente, setContrattoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [ricerca, setRicerca] = useState('');
  const [telefonoPosizione, setTelefonoPosizione] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const formVuoto = {
    numeroContratto: '',
    dataContratto: new Date().toISOString().split('T')[0],
    clienteId: '',
    nomeCliente: '',
    telefonoCliente: '',
    indirizzoConsegna: '',
    cittaConsegna: '',
    prodottoId: '',
    nomeProdotto: '',
    descrizione: '',
    misure: '',
    tessuto: '',
    colore: '',
    accessori: '',
    prezzo: '',
    acconto: '',
    dataAcconto: '',
    saldo: '',
    dataConsegna: '',
    condizioniPagamento: '30% acconto alla conferma, saldo alla consegna',
    garanzia: '24 mesi per difetti di conformità secondo normativa vigente',
    note: '',
    stato: 'bozza'
  };

  const [form, setForm] = useState(formVuoto);

  useEffect(() => {
    caricaTutto();
  }, []);

  const caricaTutto = () => {
    Promise.all([
      fetch(`${API_URL}/api/contratti`, { cache: 'no-store' }).then(r => r.json()),
      fetch(`${API_URL}/api/clienti`, { cache: 'no-store' }).then(r => r.json()),
      fetch(`${API_URL}/api/prodotti`, { cache: 'no-store' }).then(r => r.json()),
      fetch(`${API_URL}/api/negozio`, { cache: 'no-store' }).then(r => r.json())
    ])
      .then(([cont, cli, prod, neg]) => {
        setContratti(cont || []);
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

  const calcolaSaldo = (prezzoVal, accontoVal) => {
    const p = parseFloat(String(prezzoVal || '').replace(',', '.')) || 0;
    const a = parseFloat(String(accontoVal || '').replace(',', '.')) || 0;
    if (!prezzoVal && !accontoVal) return '';
    return Math.max(0, p - a).toFixed(2);
  };

  const separaIndirizzoECitta = (indirizzoCompleto) => {
    if (!indirizzoCompleto) return { via: '', citta: '' };
    const parti = indirizzoCompleto.split(',');
    if (parti.length >= 2) {
      const via = parti[0].trim();
      const citta = parti.slice(1).join(', ').trim();
      return { via, citta };
    }
    return { via: indirizzoCompleto.trim(), citta: '' };
  };

  const componiDestinazioneCompleta = (via, citta) => {
    return [via, citta].map(v => (v || '').trim()).filter(Boolean).join(', ');
  };

  const generaLinkMaps = (via, citta) => {
    const destinazione = componiDestinazioneCompleta(via, citta);
    if (!destinazione) return '';
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destinazione)}`;
  };

  const handleApriMaps = (via, citta) => {
    const link = generaLinkMaps(via, citta);
    if (!link) {
      alert('Inserisci prima la via e la città di consegna.');
      return;
    }
    window.open(link, '_blank');
  };

  const handleInviaPosizioneWhatsApp = (via, citta, riferimentoContratto, nomeCliente) => {
    const destinazione = componiDestinazioneCompleta(via, citta);
    if (!destinazione) {
      alert('Inserisci prima la via e la città di consegna.');
      return;
    }
    const numeroPulito = (telefonoPosizione || '').replace(/[^0-9+]/g, '');
    if (!numeroPulito) {
      alert('Inserisci un numero di cellulare a cui inviare la posizione su WhatsApp.');
      return;
    }
    const numeroWa = numeroPulito.startsWith('+')
      ? numeroPulito.slice(1)
      : (numeroPulito.startsWith('39') ? numeroPulito : `39${numeroPulito}`);

    const linkMaps = generaLinkMaps(via, citta);
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const testo = `${nomeNegozio} - Posizione Consegna
Contratto: ${riferimentoContratto || '-'}
Cliente: ${nomeCliente || '-'}
Indirizzo: ${destinazione}

Apri su Google Maps:
${linkMaps}`;
    window.open(`https://wa.me/${numeroWa}?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const aggiornato = { ...form, [name]: value };
    if (name === 'prezzo' || name === 'acconto') {
      aggiornato.saldo = calcolaSaldo(
        name === 'prezzo' ? value : form.prezzo,
        name === 'acconto' ? value : form.acconto
      );
    }
    setForm(aggiornato);
    setMessaggio('');
  };

  const handleSelezionaCliente = (e) => {
    const id = e.target.value;
    const cli = clienti.find(c => c.id === id);
    if (cli) {
      const nomeCompleto = cli.tipo === 'azienda'
        ? (cli.azienda || `${cli.nome} ${cli.cognome || ''}`.trim())
        : `${cli.nome} ${cli.cognome || ''}`.trim();
      const cittaCompleta = [cli.cap, cli.citta, cli.provincia ? `(${cli.provincia})` : ''].filter(Boolean).join(' ');
      setForm({
        ...form,
        clienteId: cli.id,
        nomeCliente: nomeCompleto,
        telefonoCliente: cli.telefono || '',
        indirizzoConsegna: cli.indirizzo || '',
        cittaConsegna: cittaCompleta
      });
    } else {
      setForm({ ...form, clienteId: '' });
    }
  };

  const handleSelezionaProdotto = (e) => {
    const id = e.target.value;
    const prod = prodotti.find(p => p.id === id);
    if (prod) {
      const nuovoSaldo = calcolaSaldo(prod.prezzo || '', form.acconto);
      setForm({
        ...form,
        prodottoId: prod.id,
        nomeProdotto: prod.nome || '',
        descrizione: prod.descrizione || '',
        misure: prod.misure || '',
        prezzo: prod.prezzo || '',
        saldo: nuovoSaldo
      });
    } else {
      setForm({ ...form, prodottoId: '' });
    }
  };

  const generaNumero = () => {
    const anno = new Date().getFullYear();
    const prog = (contratti.length + 1).toString().padStart(3, '0');
    return `CNT-${anno}-${prog}`;
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, numeroContratto: generaNumero() });
    setContrattoCorrente(null);
    setTelefonoPosizione('');
    setModalita('form');
    setMessaggio('');
  };

  const caricaInForm = (c) => {
    const { via, citta } = separaIndirizzoECitta(c.indirizzo_consegna || '');
    return {
      numeroContratto: c.numero_contratto,
      dataContratto: c.data_contratto || '',
      clienteId: '',
      nomeCliente: c.nome_cliente || '',
      telefonoCliente: c.telefono_cliente || '',
      indirizzoConsegna: via,
      cittaConsegna: citta,
      prodottoId: c.prodotto_id || '',
      nomeProdotto: c.nome_prodotto || '',
      descrizione: c.descrizione || '',
      misure: c.misure || '',
      tessuto: c.tessuto || '',
      colore: c.colore || '',
      accessori: c.accessori || '',
      prezzo: c.prezzo || '',
      acconto: c.acconto || '',
      dataAcconto: c.data_acconto || '',
      saldo: c.saldo || calcolaSaldo(c.prezzo, c.acconto),
      dataConsegna: c.data_consegna || '',
      condizioniPagamento: c.condizioni_pagamento || '',
      garanzia: c.garanzia || '',
      note: c.note || '',
      stato: c.stato || 'bozza'
    };
  };

  const handleVedi = (c) => {
    setForm(caricaInForm(c));
    setContrattoCorrente(c.numero_contratto);
    setTelefonoPosizione('');
    setModalita('vista');
    setMessaggio('');
  };

  const handleModifica = (c) => {
    setForm(caricaInForm(c));
    setContrattoCorrente(c.numero_contratto);
    setTelefonoPosizione('');
    setModalita('form');
    setMessaggio('');
  };

  const handleElimina = (numero) => {
    if (window.confirm(`Eliminare definitivamente il contratto ${numero}?`)) {
      setSaving(true);
      fetch(`${API_URL}/api/contratti/${encodeURIComponent(numero)}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          setContratti(contratti.filter(c => c.numero_contratto !== numero));
          setSaving(false);
          setModalita('lista');
          setMessaggio('Contratto eliminato');
          setTimeout(() => setMessaggio(''), 2000);
        })
        .catch(err => {
          setMessaggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const handleSalva = () => {
    if (!form.nomeCliente.trim() || !form.nomeProdotto.trim()) {
      setMessaggio('Inserire almeno il nome cliente e il modello prodotto');
      return;
    }

    setSaving(true);
    const method = contrattoCorrente ? 'PUT' : 'POST';
    const url = contrattoCorrente
      ? `${API_URL}/api/contratti/${encodeURIComponent(form.numeroContratto)}`
      : `${API_URL}/api/contratti`;

    const indirizzoConsegnaCompleto = componiDestinazioneCompleta(form.indirizzoConsegna, form.cittaConsegna);

    const body = {
      numeroContratto: form.numeroContratto,
      dataContratto: form.dataContratto,
      nomeCliente: form.nomeCliente,
      telefonoCliente: form.telefonoCliente,
      indirizzoConsegna: indirizzoConsegnaCompleto,
      prodottoId: form.prodottoId,
      nomeProdotto: form.nomeProdotto,
      descrizione: form.descrizione,
      misure: form.misure,
      tessuto: form.tessuto,
      colore: form.colore,
      accessori: form.accessori,
      prezzo: form.prezzo,
      acconto: form.acconto,
      dataAcconto: form.dataAcconto,
      saldo: form.saldo,
      dataConsegna: form.dataConsegna,
      condizioniPagamento: form.condizioniPagamento,
      garanzia: form.garanzia,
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
          caricaTutto();
          setMessaggio('Contratto salvato correttamente');
          setSaving(false);
          setTimeout(() => {
            setModalita('lista');
            setMessaggio('');
          }, 1200);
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

  const handleInviaWhatsApp = () => {
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const destinazione = componiDestinazioneCompleta(form.indirizzoConsegna, form.cittaConsegna);
    const testo = `Gentile ${form.nomeCliente},

Le inviamo il riepilogo del Contratto N. ${form.numeroContratto} di ${nomeNegozio}:
- Modello: ${form.nomeProdotto}
${form.misure ? `- Misure: ${form.misure}
` : ''}${form.tessuto ? `- Tessuto: ${form.tessuto}
` : ''}${form.colore ? `- Colore: ${form.colore}
` : ''}${form.prezzo ? `- Totale: Euro ${form.prezzo}
` : ''}${form.acconto ? `- Acconto versato: Euro ${form.acconto}
` : ''}${form.saldo ? `- Saldo alla consegna: Euro ${form.saldo}
` : ''}${form.dataConsegna ? `- Consegna prevista: ${form.dataConsegna}
` : ''}${destinazione ? `- Indirizzo consegna: ${destinazione}
` : ''}
Restiamo a disposizione.`;
    const tel = (form.telefonoCliente || '').replace(/[^0-9]/g, '');
    const url = tel ? `https://wa.me/39${tel}?text=${encodeURIComponent(testo)}` : `https://wa.me/?text=${encodeURIComponent(testo)}`;
    window.open(url, '_blank');
  };

  const handleStampaPDF = () => {
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const indirizzoNegozio = [negozio.indirizzo, negozio.cap, negozio.citta, negozio.provincia ? `(${negozio.provincia})` : ''].filter(Boolean).join(' ');
    const destinazione = componiDestinazioneCompleta(form.indirizzoConsegna, form.cittaConsegna);
    const finestra = window.open('', '_blank');
    finestra.document.write(`
      <html>
        <head>
          <title>Contratto ${form.numeroContratto}</title>
          <style>
            body { font-family: Georgia, serif; color: #111; padding: 40px; max-width: 800px; margin: 0 auto; line-height: 1.5; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 20px; margin-bottom: 25px; }
            .logo { max-height: 70px; margin-bottom: 10px; }
            .title { font-size: 24px; letter-spacing: 0.08em; text-transform: uppercase; margin: 0; }
            .meta { text-align: right; font-family: sans-serif; font-size: 13px; }
            .box { border: 1px solid #ddd; padding: 15px; margin-bottom: 20px; background: #fafafa; font-family: sans-serif; font-size: 13px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-family: sans-serif; font-size: 13px; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background: #f2f2f2; text-transform: uppercase; font-size: 11px; letter-spacing: 0.05em; width: 32%; }
            .totali { width: 50%; margin-left: auto; }
            .clausole { font-family: sans-serif; font-size: 12px; color: #444; margin-top: 20px; border-top: 1px solid #ddd; padding-top: 15px; }
            .firme { display: flex; justify-content: space-between; margin-top: 50px; font-family: sans-serif; font-size: 13px; }
            .firma-box { width: 42%; border-top: 1px solid #111; padding-top: 8px; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              ${negozio.logo ? `<img src="${negozio.logo}" class="logo" /><br/>` : ''}
              <strong>${nomeNegozio}</strong><br/>
              <span style="font-family: sans-serif; font-size: 12px; color: #555;">
                ${indirizzoNegozio}<br/>
                ${negozio.p_iva ? `P.IVA: ${negozio.p_iva} ` : ''}${negozio.telefono ? `- Tel: ${negozio.telefono}` : ''}<br/>
                ${negozio.email ? `Email: ${negozio.email}` : ''}
              </span>
            </div>
            <div class="meta">
              <h1 class="title">Contratto d'Ordine</h1>
              <p><strong>Numero:</strong> ${form.numeroContratto}<br/>
              <strong>Data:</strong> ${form.dataContratto}<br/>
              <strong>Stato:</strong> ${form.stato.toUpperCase()}</p>
            </div>
          </div>

          <div class="box">
            <strong>Acquirente / Destinatario:</strong><br/>
            ${form.nomeCliente}<br/>
            ${form.telefonoCliente ? `Telefono: ${form.telefonoCliente}<br/>` : ''}
            ${destinazione ? `Indirizzo di consegna: ${destinazione}` : ''}
          </div>

          <table>
            <tr><th>Modello Prodotto</th><td><strong>${form.nomeProdotto}</strong> ${form.prodottoId ? `(${form.prodottoId})` : ''}</td></tr>
            ${form.descrizione ? `<tr><th>Descrizione</th><td>${form.descrizione}</td></tr>` : ''}
            ${form.misure ? `<tr><th>Misure</th><td>${form.misure}</td></tr>` : ''}
            ${form.tessuto ? `<tr><th>Rivestimento / Tessuto</th><td>${form.tessuto}</td></tr>` : ''}
            ${form.colore ? `<tr><th>Colore</th><td>${form.colore}</td></tr>` : ''}
            ${form.accessori ? `<tr><th>Accessori</th><td>${form.accessori}</td></tr>` : ''}
            ${form.dataConsegna ? `<tr><th>Data Consegna Prevista</th><td><strong>${form.dataConsegna}</strong></td></tr>` : ''}
          </table>

          <table class="totali">
            <tr><th>Importo Totale</th><td><strong>Euro ${form.prezzo || '0.00'}</strong></td></tr>
            <tr><th>Acconto Versato ${form.dataAcconto ? `(${form.dataAcconto})` : ''}</th><td>Euro ${form.acconto || '0.00'}</td></tr>
            <tr><th>Saldo alla Consegna</th><td><strong>Euro ${form.saldo || '0.00'}</strong></td></tr>
          </table>

          <div class="clausole">
            ${form.condizioniPagamento ? `<p><strong>Condizioni di pagamento:</strong> ${form.condizioniPagamento}</p>` : ''}
            ${form.garanzia ? `<p><strong>Garanzia:</strong> ${form.garanzia}</p>` : ''}
            ${form.note ? `<p><strong>Note aggiuntive:</strong> ${form.note}</p>` : ''}
            ${negozio.iban ? `<p><strong>Coordinate Bancarie:</strong> ${negozio.banca || ''} - IBAN: ${negozio.iban} - Intestatario: ${negozio.intestatario_conto || nomeNegozio}</p>` : ''}
          </div>

          <div class="firme">
            <div class="firma-box">Timbro e Firma Azienda<br/><small>${nomeNegozio}</small></div>
            <div class="firma-box">Firma del Cliente per Accettazione<br/><small>${form.nomeCliente}</small></div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    finestra.document.close();
  };

  const contrattiFiltrati = contratti.filter(c => {
    if (!ricerca.trim()) return true;
    const q = ricerca.toLowerCase();
    return (
      (c.numero_contratto || '').toLowerCase().includes(q) ||
      (c.nome_cliente || '').toLowerCase().includes(q) ||
      (c.nome_prodotto || '').toLowerCase().includes(q) ||
      (c.indirizzo_consegna || '').toLowerCase().includes(q)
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
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento contratti...</div>;
  }

  const destinazioneAttuale = componiDestinazioneCompleta(form.indirizzoConsegna, form.cittaConsegna);

  const renderBoxConsegnaMaps = (solaLettura) => (
    <div style={{
      gridColumn: '1 / -1',
      border: '2px solid #111',
      background: '#f8f8f8',
      padding: '1.2rem',
      borderRadius: '4px',
      marginTop: '0.4rem',
      marginBottom: '0.4rem'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.8rem', marginBottom: '1rem' }}>
        <div>
          <strong style={{ display: 'block', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#111' }}>
            Consegna in Via e Città &amp; Navigazione Google Maps
          </strong>
          <span style={{ fontSize: '0.8rem', color: '#555' }}>
            Verifica subito il percorso su Maps oppure invia la posizione via WhatsApp al trasportatore o al cliente.
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleApriMaps(form.indirizzoConsegna, form.cittaConsegna)}
          style={{
            padding: '0.6rem 1.1rem',
            background: '#111',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            fontWeight: '600'
          }}
        >
          Apri Posizione su Maps
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <div>
          <label style={labelStyle}>Consegna in Via / Piazza e Civico</label>
          {solaLettura ? (
            <div style={{ ...inputReadOnlyStyle, background: '#fff' }}>{form.indirizzoConsegna || '-'}</div>
          ) : (
            <input
              type="text"
              name="indirizzoConsegna"
              value={form.indirizzoConsegna}
              onChange={handleChange}
              placeholder="es. Via Roma 45"
              style={inputStyle}
            />
          )}
        </div>
        <div>
          <label style={labelStyle}>Città / Comune</label>
          {solaLettura ? (
            <div style={{ ...inputReadOnlyStyle, background: '#fff' }}>{form.cittaConsegna || '-'}</div>
          ) : (
            <input
              type="text"
              name="cittaConsegna"
              value={form.cittaConsegna}
              onChange={handleChange}
              placeholder="es. Canicattì (AG)"
              style={inputStyle}
            />
          )}
        </div>
      </div>

      <div style={{
        display: 'flex',
        gap: '0.8rem',
        alignItems: 'flex-end',
        flexWrap: 'wrap',
        borderTop: '1px solid #ddd',
        paddingTop: '0.9rem'
      }}>
        <div style={{ flex: '1', minWidth: '220px' }}>
          <label style={labelStyle}>Invia posizione via WhatsApp al numero</label>
          <input
            type="tel"
            value={telefonoPosizione}
            onChange={(e) => setTelefonoPosizione(e.target.value)}
            placeholder="Inserisci numero cellulare (es. 3291389172)"
            style={inputStyle}
          />
        </div>
        <button
          type="button"
          onClick={() => handleInviaPosizioneWhatsApp(form.indirizzoConsegna, form.cittaConsegna, form.numeroContratto, form.nomeCliente)}
          style={{
            padding: '0.7rem 1.2rem',
            background: '#fff',
            color: '#111',
            border: '1px solid #111',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            fontWeight: '600'
          }}
        >
          Invia Posizione WhatsApp
        </button>
      </div>
    </div>
  );

  // VISTA DETTAGLIO
  if (modalita === 'vista') {
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Contratto {form.numeroContratto}</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Data: <strong>{form.dataContratto}</strong> — Stato: <strong>{form.stato.toUpperCase()}</strong></p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna ai contratti</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Cliente</label>
            <div style={inputReadOnlyStyle}>{form.nomeCliente}</div>
          </div>
          <div>
            <label style={labelStyle}>Telefono Cliente</label>
            <div style={inputReadOnlyStyle}>{form.telefonoCliente || '-'}</div>
          </div>

          {renderBoxConsegnaMaps(true)}

          <div>
            <label style={labelStyle}>Modello Prodotto</label>
            <div style={inputReadOnlyStyle}>{form.nomeProdotto}</div>
          </div>
          <div>
            <label style={labelStyle}>Data Consegna Prevista</label>
            <div style={inputReadOnlyStyle}>{form.dataConsegna || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Misure</label>
            <div style={inputReadOnlyStyle}>{form.misure || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Tessuto / Colore</label>
            <div style={inputReadOnlyStyle}>{[form.tessuto, form.colore].filter(Boolean).join(' - ') || '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione / Accessori</label>
            <div style={inputReadOnlyStyle}>{[form.descrizione, form.accessori].filter(Boolean).join(' | ') || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Prezzo Totale (Euro)</label>
            <div style={inputReadOnlyStyle}>{form.prezzo ? `Euro ${form.prezzo}` : '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Acconto Versato {form.dataAcconto ? `(${form.dataAcconto})` : ''}</label>
            <div style={inputReadOnlyStyle}>{form.acconto ? `Euro ${form.acconto}` : 'Euro 0.00'}</div>
          </div>
          <div>
            <label style={labelStyle}>Saldo alla Consegna (Euro)</label>
            <div style={{ ...inputReadOnlyStyle, fontWeight: 'bold' }}>{form.saldo ? `Euro ${form.saldo}` : '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Condizioni Pagamento</label>
            <div style={inputReadOnlyStyle}>{form.condizioniPagamento || '-'}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
          <button onClick={() => setModalita('form')} style={buttonStyle}>Modifica</button>
          <button onClick={handleStampaPDF} style={buttonSecondaryStyle}>Stampa / PDF</button>
          <button onClick={handleInviaWhatsApp} style={buttonSecondaryStyle}>Invia Contratto WhatsApp</button>
          <button onClick={() => handleElimina(form.numeroContratto)} style={buttonDangerStyle}>Elimina</button>
        </div>
      </div>
    );
  }

  // VISTA MODULO
  if (modalita === 'form') {
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
              {contrattoCorrente ? `Modifica contratto ${form.numeroContratto}` : 'Nuovo contratto'}
            </h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Numero: <strong>{form.numeroContratto}</strong></p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna ai contratti</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Data Contratto</label>
            <input type="date" name="dataContratto" value={form.dataContratto} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Stato</label>
            <select name="stato" value={form.stato} onChange={handleChange} style={inputStyle}>
              <option value="bozza">Bozza</option>
              <option value="firmato">Firmato</option>
              <option value="in_lavorazione">In lavorazione</option>
              <option value="consegnato">Consegnato</option>
            </select>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Richiama da Anagrafica Clienti</label>
            <select value={form.clienteId} onChange={handleSelezionaCliente} style={inputStyle}>
              <option value="">-- Seleziona un cliente (oppure compila manualmente sotto) --</option>
              {clienti.map(c => (
                <option key={c.id} value={c.id}>
                  {c.tipo === 'azienda' ? c.azienda : `${c.nome} ${c.cognome || ''}`} ({c.citta || 'N/D'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Nome Cliente / Azienda *</label>
            <input type="text" name="nomeCliente" value={form.nomeCliente} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Telefono Cliente</label>
            <input type="text" name="telefonoCliente" value={form.telefonoCliente} onChange={handleChange} style={inputStyle} />
          </div>

          {renderBoxConsegnaMaps(false)}

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Richiama Modello da Catalogo</label>
            <select value={form.prodottoId} onChange={handleSelezionaProdotto} style={inputStyle}>
              <option value="">-- Seleziona un modello dal catalogo --</option>
              {prodotti.map(p => (
                <option key={p.id} value={p.id}>{p.id} - {p.nome}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Modello Prodotto *</label>
            <input type="text" name="nomeProdotto" value={form.nomeProdotto} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Data Consegna Prevista</label>
            <input type="date" name="dataConsegna" value={form.dataConsegna} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Misure</label>
            <input type="text" name="misure" value={form.misure} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Tessuto</label>
            <input type="text" name="tessuto" value={form.tessuto} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Colore</label>
            <input type="text" name="colore" value={form.colore} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Accessori</label>
            <input type="text" name="accessori" value={form.accessori} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione</label>
            <textarea name="descrizione" value={form.descrizione} onChange={handleChange} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
          </div>

          <div>
            <label style={labelStyle}>Prezzo Totale (Euro)</label>
            <input type="text" name="prezzo" value={form.prezzo} onChange={handleChange} placeholder="es. 2400.00" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Acconto Versato (Euro)</label>
            <input type="text" name="acconto" value={form.acconto} onChange={handleChange} placeholder="es. 800.00" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Data Acconto</label>
            <input type="date" name="dataAcconto" value={form.dataAcconto} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Saldo alla Consegna (Euro)</label>
            <input type="text" name="saldo" value={form.saldo} onChange={handleChange} style={{ ...inputStyle, background: '#f8f8f8', fontWeight: 'bold' }} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Condizioni di Pagamento</label>
            <input type="text" name="condizioniPagamento" value={form.condizioniPagamento} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Garanzia</label>
            <input type="text" name="garanzia" value={form.garanzia} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Note</label>
            <textarea name="note" value={form.note} onChange={handleChange} rows="2" style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <button onClick={handleSalva} disabled={saving} style={buttonStyle}>
            {saving ? 'Salvataggio...' : 'Salva Contratto'}
          </button>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Annulla</button>
          {messaggio && (
            <span style={{ color: messaggio.includes('Errore') || messaggio.includes('Inserire') ? '#c62828' : '#2e7d32', fontSize: '0.9rem' }}>
              {messaggio}
            </span>
          )}
        </div>
      </div>
    );
  }

  // LISTA CONTRATTI
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.2rem' }}>Contratti</h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>Archivio ordini e contratti di vendita ({contratti.length} totali)</p>
        </div>
        <button onClick={handleNuovo} style={buttonStyle}>+ Nuovo Contratto</button>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          value={ricerca}
          onChange={(e) => setRicerca(e.target.value)}
          placeholder="Cerca per numero contratto, cliente, modello o indirizzo consegna..."
          style={{ ...inputStyle, maxWidth: '420px' }}
        />
      </div>

      {contrattiFiltrati.length === 0 ? (
        <div style={{ border: '1px solid #e0e0e0', padding: '3rem', textAlign: 'center', color: '#777', borderRadius: '4px' }}>
          Nessun contratto trovato. Clicca su "+ Nuovo Contratto" per crearne uno.
        </div>
      ) : (
        <div style={{ overflowX: 'auto', border: '1px solid #e0e0e0', borderRadius: '4px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#f8f8f8', borderBottom: '1px solid #e0e0e0' }}>
                <th style={{ padding: '0.9rem', textAlign: 'left', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Numero</th>
                <th style={{ padding: '0.9rem', textAlign: 'left', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Cliente</th>
                <th style={{ padding: '0.9rem', textAlign: 'left', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Consegna</th>
                <th style={{ padding: '0.9rem', textAlign: 'left', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Modello</th>
                <th style={{ padding: '0.9rem', textAlign: 'left', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Totale / Saldo</th>
                <th style={{ padding: '0.9rem', textAlign: 'right', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Azioni</th>
              </tr>
            </thead>
            <tbody>
              {contrattiFiltrati.map(c => {
                const { via, citta } = separaIndirizzoECitta(c.indirizzo_consegna || '');
                return (
                  <tr key={c.numero_contratto} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.9rem', fontFamily: 'monospace' }}>{c.numero_contratto}</td>
                    <td style={{ padding: '0.9rem', fontWeight: '500' }}>{c.nome_cliente}</td>
                    <td style={{ padding: '0.9rem', color: '#555' }}>
                      {c.indirizzo_consegna ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <span>{c.indirizzo_consegna}</span>
                          <button type="button" onClick={() => handleApriMaps(via, citta)} style={buttonSmallStyle}>Maps</button>
                        </div>
                      ) : '-'}
                    </td>
                    <td style={{ padding: '0.9rem' }}>{c.nome_prodotto}</td>
                    <td style={{ padding: '0.9rem' }}>
                      {c.prezzo ? `Euro ${c.prezzo}` : '-'}
                      {c.saldo ? <span style={{ display: 'block', fontSize: '0.75rem', color: '#666' }}>Saldo: Euro {c.saldo}</span> : null}
                    </td>
                    <td style={{ padding: '0.9rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button onClick={() => handleVedi(c)} style={buttonSmallStyle}>Vedi</button>
                      <button onClick={() => handleModifica(c)} style={buttonSmallStyle}>Modifica</button>
                      <button onClick={() => handleElimina(c.numero_contratto)} style={buttonSmallDangerStyle}>Elimina</button>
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

export default Contracts;
