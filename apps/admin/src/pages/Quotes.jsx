import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Quotes() {
  const [preventivi, setPreventivi] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [modalita, setModalita] = useState('lista');
  const [preventivoCorrente, setPreventivoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [numeroWhatsApp, setNumeroWhatsApp] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/preventivi`).then(r => r.json()),
      fetch(`${API_URL}/api/prodotti`).then(r => r.json()),
      fetch(`${API_URL}/api/clienti`).then(r => r.json()),
      fetch(`${API_URL}/api/negozio`).then(r => r.json())
    ])
      .then(([prev, prod, cli, neg]) => {
        setPreventivi(prev || []);
        setProdotti(prod || []);
        setClienti(cli || []);
        setNegozio(neg || {});
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  }, []);

  const formVuoto = {
    numero: '',
    data: new Date().toISOString().split('T')[0],
    clienteId: '',
    nomeCliente: '',
    cognomeCliente: '',
    tipoCliente: 'privato',
    aziendaCliente: '',
    telefonoCliente: '',
    emailCliente: '',
    indirizzoCliente: '',
    cittaCliente: '',
    capCliente: '',
    provinciaCliente: '',
    prodottoId: '',
    nomeProdotto: '',
    descrizione: '',
    misure: '',
    tessuto: '',
    colore: '',
    accessori: '',
    prezzo: '',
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
      const nomeCompleto = cliente.tipo === 'azienda'
        ? (cliente.azienda || cliente.nome)
        : `${cliente.nome} ${cliente.cognome || ''}`.trim();
      setForm({
        ...form,
        clienteId: id,
        nomeCliente: cliente.nome || '',
        cognomeCliente: cliente.cognome || '',
        tipoCliente: cliente.tipo || 'privato',
        aziendaCliente: cliente.azienda || '',
        telefonoCliente: cliente.telefono || '',
        emailCliente: cliente.email || '',
        indirizzoCliente: cliente.indirizzo || '',
        cittaCliente: cliente.citta || '',
        capCliente: cliente.cap || '',
        provinciaCliente: cliente.provincia || '',
        nomeProdotto: form.nomeProdotto
      });
      setNumeroWhatsApp(cliente.telefono || '');
    } else {
      setForm({
        ...form,
        clienteId: '',
        nomeCliente: '',
        cognomeCliente: '',
        tipoCliente: 'privato',
        aziendaCliente: '',
        telefonoCliente: '',
        emailCliente: '',
        indirizzoCliente: '',
        cittaCliente: '',
        capCliente: '',
        provinciaCliente: ''
      });
      setNumeroWhatsApp('');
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
    setForm({
      numero: prev.numero,
      data: prev.data,
      clienteId: prev.cliente_id || '',
      nomeCliente: prev.nome_cliente || '',
      cognomeCliente: prev.cognome_cliente || '',
      tipoCliente: prev.tipo_cliente || 'privato',
      aziendaCliente: prev.azienda_cliente || '',
      telefonoCliente: prev.telefono_cliente || '',
      emailCliente: prev.email_cliente || '',
      indirizzoCliente: prev.indirizzo_cliente || '',
      cittaCliente: prev.citta_cliente || '',
      capCliente: prev.cap_cliente || '',
      provinciaCliente: prev.provincia_cliente || '',
      prodottoId: prev.prodotto_id || '',
      nomeProdotto: prev.nome_prodotto || '',
      descrizione: prev.descrizione || '',
      misure: prev.misure || '',
      tessuto: prev.tessuto || '',
      colore: prev.colore || '',
      accessori: prev.accessori || '',
      prezzo: prev.prezzo || '',
      note: prev.note || '',
      stato: prev.stato || 'bozza'
    });
    setPreventivoCorrente(prev.numero);
    setModalita('form');
    setNumeroWhatsApp(prev.telefono_cliente || '');
  };

  const handleElimina = (numero) => {
    if (window.confirm('Eliminare questo preventivo?')) {
      setSaving(true);
      fetch(`${API_URL}/api/preventivi/${encodeURIComponent(numero)}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          const aggiornati = preventivi.filter(p => p.numero !== numero);
          setPreventivi(aggiornati);
          setSaving(false);
        })
        .catch(err => {
          setMessaggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const handleSalva = () => {
    if (!form.nomeCliente.trim() && !form.aziendaCliente.trim()) {
      setMessaggio('Selezionare un cliente o inserire il nome');
      return;
    }
    if (!form.nomeProdotto.trim()) {
      setMessaggio('Selezionare un prodotto dall\'archivio');
      return;
    }

    setSaving(true);
    const method = preventivoCorrente ? 'PUT' : 'POST';
    const url = preventivoCorrente
      ? `${API_URL}/api/preventivi/${encodeURIComponent(form.numero)}`
      : `${API_URL}/api/preventivi`;

    const nomeCompleto = form.tipoCliente === 'azienda'
      ? (form.aziendaCliente || form.nomeCliente)
      : `${form.nomeCliente} ${form.cognomeCliente || ''}`.trim();

    const body = {
      numero: form.numero,
      data: form.data,
      clienteId: form.clienteId || null,
      nomeCliente: nomeCompleto,
      cognomeCliente: form.cognomeCliente || null,
      tipoCliente: form.tipoCliente,
      aziendaCliente: form.aziendaCliente || null,
      telefonoCliente: form.telefonoCliente || null,
      emailCliente: form.emailCliente || null,
      indirizzoCliente: form.indirizzoCliente || null,
      cittaCliente: form.cittaCliente || null,
      capCliente: form.capCliente || null,
      provinciaCliente: form.provinciaCliente || null,
      prodottoId: form.prodottoId || null,
      nomeProdotto: form.nomeProdotto,
      descrizione: form.descrizione,
      misure: form.misure,
      tessuto: form.tessuto,
      colore: form.colore,
      accessori: form.accessori,
      prezzo: form.prezzo,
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
          fetch(`${API_URL}/api/preventivi`)
            .then(res => res.json())
            .then(data => {
              setPreventivi(data || []);
              setMessaggio('Preventivo salvato correttamente');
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

  const handleConvertiContratto = (prev) => {
    if (window.confirm('Convertire questo preventivo in contratto?')) {
      setSaving(true);
      const anno = new Date().getFullYear();
      const numeroContratto = `CON-${anno}-${Date.now().toString().slice(-6)}`;
      const contratto = {
        numeroContratto,
        dataContratto: new Date().toISOString().split('T')[0],
        nomeCliente: prev.nome_cliente,
        telefonoCliente: prev.telefono_cliente,
        nomeProdotto: prev.nome_prodotto,
        prodottoId: prev.prodotto_id,
        descrizione: prev.descrizione,
        misure: prev.misure,
        tessuto: prev.tessuto,
        colore: prev.colore,
        accessori: prev.accessori,
        prezzo: prev.prezzo,
        dataConsegna: '',
        condizioniPagamento: '30% all\'ordine, 70% alla consegna',
        garanzia: '24 mesi su struttura e meccanismi, 12 mesi su rivestimento',
        note: prev.note,
        stato: 'bozza'
      };

      fetch(`${API_URL}/api/contratti`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contratto)
      })
        .then(res => res.json())
        .then(data => {
          if (data.ok) {
            const aggiornato = { ...prev, stato: 'convertito' };
            return fetch(`${API_URL}/api/preventivi/${encodeURIComponent(prev.numero)}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(aggiornato)
            });
          }
          throw new Error('Errore nella creazione del contratto');
        })
        .then(() => {
          const aggiornati = preventivi.map(p => p.numero === prev.numero ? { ...p, stato: 'convertito' } : p);
          setPreventivi(aggiornati);
          setMessaggio(`Preventivo convertito in contratto N. ${numeroContratto}`);
          setSaving(false);
        })
        .catch(err => {
          setMessaggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const handleStampaPDF = (prev) => {
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const indirizzoNegozio = negozio.indirizzo
      ? `${negozio.indirizzo}, ${negozio.cap || ''} ${negozio.citta || ''} ${negozio.provincia || ''}`.replace(/\s+/g, ' ').trim()
      : 'Via Cimabue 13, Canicatti (AG)';
    const pIva = negozio.p_iva || '';
    const cf = negozio.codice_fiscale || '';
    const telefonoNegozio = negozio.telefono || '';
    const emailNegozio = negozio.email || '';
    const logo = negozio.logo || '';

    const nomeCliente = prev.nome_cliente || prev.nomeCliente || '';
    const indirizzoCliente = prev.indirizzo_cliente || prev.indirizzoCliente || '';
    const cittaCliente = prev.citta_cliente || prev.cittaCliente || '';
    const capCliente = prev.cap_cliente || prev.capCliente || '';
    const provinciaCliente = prev.provincia_cliente || prev.provinciaCliente || '';
    const indirizzoCompletoCliente = [indirizzoCliente, capCliente, cittaCliente, provinciaCliente].filter(Boolean).join(', ');
    const telefonoCliente = prev.telefono_cliente || prev.telefonoCliente || '';
    const emailCliente = prev.email_cliente || prev.emailCliente || '';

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
            <p>${indirizzoNegozio}</p>
            ${pIva ? `<p>P.IVA: ${pIva}${cf ? ' - C.F.: ' + cf : ''}</p>` : ''}
            ${telefonoNegozio ? `<p>Tel: ${telefonoNegozio}</p>` : ''}
            ${emailNegozio ? `<p>${emailNegozio}</p>` : ''}
          </div>
        </div>

        <div class="titolo">
          <h2>Preventivo</h2>
          <p>N. ${prev.numero} del ${new Date(prev.data).toLocaleDateString('it-IT')}</p>
        </div>

        <div class="info-box">
          <div>
            <h4>Spett.le Cliente</h4>
            <p><strong>${nomeCliente}</strong></p>
            ${indirizzoCompletoCliente ? `<p>${indirizzoCompletoCliente}</p>` : ''}
            ${telefonoCliente ? `<p>Tel: ${telefonoCliente}</p>` : ''}
            ${emailCliente ? `<p>${emailCliente}</p>` : ''}
          </div>
          <div style="text-align: right;">
            <h4>Validita offerta</h4>
            <p>30 giorni dalla data di emissione</p>
            <h4 style="margin-top: 1rem;">Stato</h4>
            <p>${(prev.stato || 'bozza').charAt(0).toUpperCase() + (prev.stato || 'bozza').slice(1)}</p>
          </div>
        </div>

        <div class="prodotto">
          <h3>${prev.nome_prodotto || prev.nomeProdotto}</h3>
          ${(prev.prodotto_id || prev.prodottoId) ? `<p style="font-size: 9pt; color: #888; margin-top: -0.8rem;">Cod. ${prev.prodotto_id || prev.prodottoId}</p>` : ''}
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
          ${nomeNegozio} - ${indirizzoNegozio} ${pIva ? '- P.IVA ' + pIva : ''}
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

  const handleInviaWhatsApp = (prev) => {
    const numero = numeroWhatsApp || prev.telefono_cliente || prev.telefonoCliente;
    if (!numero || !numero.trim()) {
      setMessaggio('Inserire un numero di telefono');
      return;
    }
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const nomeCliente = prev.nome_cliente || prev.nomeCliente || 'Cliente';
    const messaggio = `Gentile ${nomeCliente},\n\n` +
      `Le inviamo il preventivo N. ${prev.numero} relativo al prodotto "${prev.nome_prodotto || prev.nomeProdotto}".\n` +
      `Restiamo a disposizione per eventuali chiarimenti.\n\n` +
      `Cordiali saluti,\n${nomeNegozio}`;
    const numeroPulito = numero.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${numeroPulito}?text=${encodeURIComponent(messaggio)}`, '_blank');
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

  const statoLabel = {
    bozza: { bg: '#f5f5f5', color: '#666' },
    inviato: { bg: '#e3f2fd', color: '#1565c0' },
    accettato: { bg: '#e8f5e9', color: '#2e7d32' },
    convertito: { bg: '#fff3e0', color: '#e65100' }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento preventivi...</div>;
  }

  if (modalita === 'lista') {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Preventivi</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              {preventivi.length} {preventivi.length === 1 ? 'preventivo registrato' : 'preventivi registrati'}
            </p>
          </div>
          <button onClick={handleNuovo} style={buttonStyle}>Nuovo preventivo</button>
        </div>

        {preventivi.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
            Nessun preventivo. Clicca "Nuovo preventivo" per iniziare.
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
                {preventivi.map(p => (
                  <tr key={p.numero} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{p.numero}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{new Date(p.data).toLocaleDateString('it-IT')}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{p.nome_cliente || p.nomeCliente}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.nome_prodotto || p.nomeProdotto}</td>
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
                      {p.stato !== 'convertito' && (
                        <button onClick={() => handleConvertiContratto(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Contratto</button>
                      )}
                      <button onClick={() => handleElimina(p.numero)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem', color: '#c62828', borderColor: '#c62828' }}>Elimina</button>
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

      {/* DATI CLIENTE */}
      <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f8f8f8', border: '1px solid #e0e0e0', borderRadius: '4px' }}>
        <h3 style={{ fontFamily: 'serif', fontSize: '1.1rem', marginBottom: '1rem', color: '#111' }}>Dati Cliente</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Seleziona cliente dall'archivio</label>
            <select value={form.clienteId} onChange={handleSelezionaCliente} style={inputStyle}>
              <option value="">-- Seleziona un cliente --</option>
              {clienti.map(c => {
                const nomeVis = c.tipo === 'azienda' ? (c.azienda || c.nome) : `${c.nome} ${c.cognome || ''}`.trim();
                return <option key={c.id} value={c.id}>{nomeVis} {c.citta ? `(${c.citta})` : ''}</option>;
              })}
            </select>
            <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.4rem' }}>
              Selezionando un cliente, i campi sottostanti verranno pre-compilati automaticamente.
            </p>
          </div>
          <div>
            <label style={labelStyle}>Tipo cliente</label>
            <input type="text" value={form.tipoCliente === 'azienda' ? 'Azienda' : 'Privato'} readOnly style={{ ...inputStyle, background: '#f0f0f0', color: '#666' }} />
          </div>
          <div>
            <label style={labelStyle}>{form.tipoCliente === 'azienda' ? 'Azienda' : 'Nome'} *</label>
            <input type="text" name="nomeCliente" value={form.nomeCliente} onChange={handleChange} placeholder={form.tipoCliente === 'azienda' ? 'Nome azienda' : 'Nome'} style={inputStyle} />
          </div>
          {form.tipoCliente === 'privato' && form.cognomeCliente && (
            <div>
              <label style={labelStyle}>Cognome</label>
              <input type="text" value={form.cognomeCliente} readOnly style={{ ...inputStyle, background: '#f0f0f0' }} />
            </div>
          )}
          {form.tipoCliente === 'azienda' && form.aziendaCliente && (
            <div>
              <label style={labelStyle}>Ragione sociale</label>
              <input type="text" value={form.aziendaCliente} readOnly style={{ ...inputStyle, background: '#f0f0f0' }} />
            </div>
          )}
          <div>
            <label style={labelStyle}>Telefono</label>
            <input type="text" name="telefonoCliente" value={form.telefonoCliente} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input type="email" name="emailCliente" value={form.emailCliente} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Indirizzo</label>
            <input type="text" name="indirizzoCliente" value={form.indirizzoCliente} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Citta</label>
            <input type="text" name="cittaCliente" value={form.cittaCliente} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>CAP</label>
              <input type="text" name="capCliente" value={form.capCliente} onChange={handleChange} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Provincia</label>
              <input type="text" name="provinciaCliente" value={form.provinciaCliente} onChange={handleChange} style={inputStyle} />
            </div>
          </div>
        </div>
      </div>

      {/* DATI PREVENTIVO */}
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
          <label style={labelStyle}>Prodotto dall'archivio *</label>
          <select name="prodottoId" value={form.prodottoId} onChange={handleSelezionaProdotto} style={inputStyle}>
            <option value="">-- Seleziona un prodotto --</option>
            {prodotti.map(p => (
              <option key={p.id} value={p.id}>{p.id} - {p.nome}</option>
            ))}
          </select>
          <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.4rem' }}>
            Selezionando un prodotto, i campi sottostanti verranno pre-compilati con i dati dell'archivio.
          </p>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Nome prodotto</label>
          <input type="text" value={form.nomeProdotto} readOnly style={{ ...inputStyle, background: '#f8f8f8' }} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Descrizione</label>
          <textarea name="descrizione" value={form.descrizione} onChange={handleChange} rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
        </div>
        <div>
          <label style={labelStyle}>Misure</label>
          <input type="text" name="misure" value={form.misure} onChange={handleChange} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Prezzo (Euro)</label>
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
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Note</label>
          <textarea name="note" value={form.note} onChange={handleChange} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
        </div>
      </div>

      {messaggio && (
        <div style={{
          padding: '0.8rem',
          background: messaggio.includes('correttamente') || messaggio.includes('convertito') ? '#e8f5e9' : '#ffebee',
          color: messaggio.includes('correttamente') || messaggio.includes('convertito') ? '#2e7d32' : '#c62828',
          borderRadius: '4px',
          marginBottom: '1rem',
          fontSize: '0.9rem'
        }}>
          {messaggio}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <div>
          <label style={labelStyle}>Numero WhatsApp per invio</label>
          <input type="text" value={numeroWhatsApp} onChange={(e) => setNumeroWhatsApp(e.target.value)} placeholder="Es. 393331234567" style={inputStyle} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        <button onClick={handleSalva} style={buttonStyle} disabled={saving}>
          {saving ? 'Salvataggio...' : 'Salva preventivo'}
        </button>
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

export default Quotes;
