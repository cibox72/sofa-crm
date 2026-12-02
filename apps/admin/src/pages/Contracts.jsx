import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Contracts() {
  const [contratti, setContratti] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [modalita, setModalita] = useState('lista');
  const [contrattoCorrente, setContrattoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [ricerca, setRicerca] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    caricaDati();
  }, []);

  const caricaDati = () => {
    Promise.all([
      fetch(`${API_URL}/api/contratti`).then(r => r.json()),
      fetch(`${API_URL}/api/prodotti`).then(r => r.json()),
      fetch(`${API_URL}/api/clienti`).then(r => r.json()),
      fetch(`${API_URL}/api/negozio`).then(r => r.json())
    ])
      .then(([contr, prod, cli, neg]) => {
        setContratti(contr || []);
        setProdotti(prod || []);
        setClienti(cli || []);
        setNegozio(neg || {});
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  };

  const formVuoto = {
    numeroContratto: '',
    dataContratto: new Date().toISOString().split('T')[0],
    clienteId: '',
    nomeCliente: '',
    telefonoCliente: '',
    indirizzoConsegna: '',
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
    condizioniPagamento: "30% all'ordine, 70% alla consegna",
    garanzia: '24 mesi su struttura e meccanismi, 12 mesi su rivestimento',
    note: '',
    stato: 'bozza'
  };

  const [form, setForm] = useState(formVuoto);

  const calcolaSaldo = (prezzoVal, accontoVal) => {
    const p = parseFloat(String(prezzoVal || '').replace(',', '.'));
    const a = parseFloat(String(accontoVal || '').replace(',', '.'));
    if (!isNaN(p) && !isNaN(a)) {
      return Math.max(0, p - a).toFixed(2).replace('.00', '');
    }
    if (!isNaN(p)) {
      return p.toFixed(2).replace('.00', '');
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nuovoForm = { ...form, [name]: value };
    if (name === 'prezzo' || name === 'acconto') {
      nuovoForm.saldo = calcolaSaldo(
        name === 'prezzo' ? value : form.prezzo,
        name === 'acconto' ? value : form.acconto
      );
    }
    setForm(nuovoForm);
    setMessaggio('');
  };

  const mappaContrattoDaDb = (contr) => {
    const p = contr.prezzo || '';
    const a = contr.acconto || '';
    const s = contr.saldo || calcolaSaldo(p, a);
    return {
      numeroContratto: contr.numero_contratto,
      dataContratto: contr.data_contratto || new Date().toISOString().split('T')[0],
      clienteId: '',
      nomeCliente: contr.nome_cliente || '',
      telefonoCliente: contr.telefono_cliente || '',
      indirizzoConsegna: contr.indirizzo_consegna || '',
      prodottoId: contr.prodotto_id || '',
      nomeProdotto: contr.nome_prodotto || '',
      descrizione: contr.descrizione || '',
      misure: contr.misure || '',
      tessuto: contr.tessuto || '',
      colore: contr.colore || '',
      accessori: contr.accessori || '',
      prezzo: p,
      acconto: a,
      dataAcconto: contr.data_acconto || '',
      saldo: s,
      dataConsegna: contr.data_consegna || '',
      condizioniPagamento: contr.condizioni_pagamento || "30% all'ordine, 70% alla consegna",
      garanzia: contr.garanzia || '24 mesi su struttura e meccanismi, 12 mesi su rivestimento',
      note: contr.note || '',
      stato: contr.stato || 'bozza'
    };
  };

  const handleSelezionaCliente = (e) => {
    const id = e.target.value;
    const cliente = clienti.find(c => c.id === id);
    if (cliente) {
      const nomeCompleto = cliente.tipo === 'azienda'
        ? (cliente.azienda || cliente.nome)
        : `${cliente.nome} ${cliente.cognome || ''}`.trim();
      const indCompleto = [cliente.indirizzo, cliente.cap, cliente.citta, cliente.provincia].filter(Boolean).join(', ');
      setForm({
        ...form,
        clienteId: id,
        nomeCliente: nomeCompleto,
        telefonoCliente: cliente.telefono || '',
        indirizzoConsegna: indCompleto
      });
    } else {
      setForm({ ...form, clienteId: '' });
    }
  };

  const handleSelezionaProdotto = (e) => {
    const id = e.target.value;
    const prodotto = prodotti.find(p => p.id === id);
    if (prodotto) {
      const nuovoPrezzo = prodotto.prezzo || '';
      setForm({
        ...form,
        prodottoId: id,
        nomeProdotto: prodotto.nome,
        descrizione: prodotto.descrizione || '',
        misure: prodotto.misure || '',
        tessuto: prodotto.tessuti ? prodotto.tessuti.split(',')[0].trim() : '',
        colore: prodotto.colori ? prodotto.colori.split(',')[0].trim() : '',
        prezzo: nuovoPrezzo,
        saldo: calcolaSaldo(nuovoPrezzo, form.acconto)
      });
    } else {
      setForm({ ...form, prodottoId: '' });
    }
  };

  const generaNumero = () => {
    const anno = new Date().getFullYear();
    const progressivo = (contratti.length + 1).toString().padStart(4, '0');
    return `CON-${anno}-${progressivo}`;
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, numeroContratto: generaNumero() });
    setContrattoCorrente(null);
    setModalita('form');
    setMessaggio('');
  };

  const handleVedi = (contr) => {
    setForm(mappaContrattoDaDb(contr));
    setContrattoCorrente(contr.numero_contratto);
    setModalita('vista');
    setMessaggio('');
  };

  const handleModifica = (contr) => {
    setForm(mappaContrattoDaDb(contr));
    setContrattoCorrente(contr.numero_contratto);
    setModalita('form');
    setMessaggio('');
  };

  const handleElimina = (numero) => {
    if (window.confirm('Eliminare definitivamente questo contratto?')) {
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
    if (!form.nomeCliente.trim()) {
      setMessaggio('Inserire il nome del cliente');
      return;
    }
    if (!form.nomeProdotto.trim()) {
      setMessaggio('Inserire il nome del prodotto');
      return;
    }

    setSaving(true);
    const method = contrattoCorrente ? 'PUT' : 'POST';
    const url = contrattoCorrente
      ? `${API_URL}/api/contratti/${encodeURIComponent(form.numeroContratto)}`
      : `${API_URL}/api/contratti`;

    const body = {
      numeroContratto: form.numeroContratto,
      dataContratto: form.dataContratto,
      nomeCliente: form.nomeCliente,
      telefonoCliente: form.telefonoCliente,
      indirizzoConsegna: form.indirizzoConsegna,
      nomeProdotto: form.nomeProdotto,
      prodottoId: form.prodottoId,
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
          caricaDati();
          setMessaggio('Contratto salvato correttamente');
          setSaving(false);
          setTimeout(() => {
            setModalita('lista');
            setMessaggio('');
          }, 1200);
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

  const handleApriMaps = (indirizzo) => {
    if (!indirizzo || !indirizzo.trim()) return;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(indirizzo)}`, '_blank');
  };

  const handleInviaWhatsApp = (contr) => {
    const numero = contr.telefono_cliente || contr.telefonoCliente;
    if (!numero || !numero.trim()) {
      setMessaggio('Numero di telefono non presente');
      return;
    }
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const indirizzoNegozio = negozio.indirizzo
      ? `${negozio.indirizzo}, ${negozio.citta || ''}`.trim()
      : 'Via Cimabue 13, Canicatti (AG)';
    const num = contr.numero_contratto || contr.numeroContratto;
    const cli = contr.nome_cliente || contr.nomeCliente;
    const prod = contr.nome_prodotto || contr.nomeProdotto;

    const messaggioTesto = `Gentile ${cli},\n\n` +
      `Le trasmettiamo il contratto di vendita N. ${num} relativo al modello "${prod}".\n` +
      `Restiamo a disposizione per qualsiasi necessita.\n\n` +
      `Cordiali saluti,\n${nomeNegozio}\n${indirizzoNegozio}`;

    const numeroPulito = numero.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${numeroPulito}?text=${encodeURIComponent(messaggioTesto)}`, '_blank');
  };

  const handleStampaPDF = (contr) => {
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const indirizzo = negozio.indirizzo
      ? `${negozio.indirizzo}, ${negozio.cap || ''} ${negozio.citta || ''} ${negozio.provincia || ''}`.replace(/\s+/g, ' ').trim()
      : 'Via Cimabue 13, Canicatti (AG)';
    const pIva = negozio.p_iva || '';
    const cf = negozio.codice_fiscale || '';
    const telefono = negozio.telefono || '';
    const email = negozio.email || '';
    const iban = negozio.iban || '';
    const banca = negozio.banca || '';
    const intestatario = negozio.intestatario_conto || nomeNegozio;
    const logo = negozio.logo || '';

    const numero = contr.numero_contratto || contr.numeroContratto;
    const data = contr.data_contratto || contr.dataContratto;
    const nomeCliente = contr.nome_cliente || contr.nomeCliente;
    const telefonoCliente = contr.telefono_cliente || contr.telefonoCliente;
    const indirizzoConsegna = contr.indirizzo_consegna || contr.indirizzoConsegna || '';
    const nomeProdotto = contr.nome_prodotto || contr.nomeProdotto;
    const prodottoId = contr.prodotto_id || contr.prodottoId;
    const descrizione = contr.descrizione || '';
    const misure = contr.misure || '';
    const tessuto = contr.tessuto || '';
    const colore = contr.colore || '';
    const accessori = contr.accessori || '';
    const prezzo = contr.prezzo || '';
    const acconto = contr.acconto || '';
    const dataAcconto = contr.data_acconto || contr.dataAcconto || '';
    const saldo = contr.saldo || calcolaSaldo(prezzo, acconto);
    const dataConsegna = contr.data_consegna || contr.dataConsegna;
    const condizioniPagamento = contr.condizioni_pagamento || contr.condizioniPagamento;
    const garanzia = contr.garanzia || '';
    const note = contr.note || '';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Contratto ${numero}</title>
        <style>
          @page { size: A4; margin: 2cm; }
          body { font-family: 'Helvetica', 'Arial', sans-serif; color: #111; font-size: 11pt; line-height: 1.5; margin: 0; padding: 0; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 1.5rem; margin-bottom: 2rem; }
          .logo-area { flex: 1; }
          .logo-area img { max-width: 150px; max-height: 80px; object-fit: contain; }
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
          .condizioni { margin: 2rem 0; }
          .condizione { margin-bottom: 1.5rem; }
          .condizione h4 { font-size: 9pt; text-transform: uppercase; letter-spacing: 0.1em; color: #111; margin: 0 0 0.3rem 0; border-bottom: 1px solid #ddd; padding-bottom: 0.2rem; }
          .condizione p { margin: 0; font-size: 10pt; }
          .prezzo-box { text-align: right; margin: 2rem 0; padding: 1.5rem; background: #111; color: #fff; }
          .prezzo-box p { margin: 0.2rem 0; font-size: 10pt; }
          .prezzo-box .totale { font-size: 22pt; font-family: 'Georgia', serif; margin-top: 0.5rem; }
          .riepilogo-pagamenti { margin-top: 1rem; padding-top: 0.8rem; border-top: 1px solid #444; font-size: 10pt; }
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
            ${pIva ? `<p>P.IVA: ${pIva}${cf ? ' - C.F.: ' + cf : ''}</p>` : ''}
            ${telefono ? `<p>Tel: ${telefono}</p>` : ''}
            ${email ? `<p>${email}</p>` : ''}
          </div>
        </div>

        <div class="titolo">
          <h2>Contratto di Vendita</h2>
          <p>N. ${numero} del ${new Date(data).toLocaleDateString('it-IT')}</p>
        </div>

        <div class="parti">
          <div class="parte">
            <h4>Il Venditore</h4>
            <p><strong>${nomeNegozio}</strong></p>
            <p>${indirizzo}</p>
            ${telefono ? `<p>Tel: ${telefono}</p>` : ''}
            ${pIva ? `<p>P.IVA: ${pIva}</p>` : ''}
          </div>
          <div class="parte">
            <h4>Il Cliente</h4>
            <p><strong>${nomeCliente}</strong></p>
            ${indirizzoConsegna ? `<p>Indirizzo / Consegna: ${indirizzoConsegna}</p>` : ''}
            ${telefonoCliente ? `<p>Tel: ${telefonoCliente}</p>` : ''}
          </div>
        </div>

        <div class="oggetto">
          <h3>Oggetto del contratto</h3>
          <p style="font-size: 12pt; margin: 0.5rem 0;">Il Venditore cede al Cliente il seguente prodotto:</p>
        </div>

        <div style="margin: 1.5rem 0;">
          <h4 style="font-family: 'Georgia', serif; font-size: 14pt; font-weight: normal; margin: 0 0 0.5rem 0;">${nomeProdotto}</h4>
          ${prodottoId ? `<p style="font-size: 9pt; color: #888; margin: 0;">Cod. ${prodottoId}</p>` : ''}
        </div>

        <div class="descrizione">
          <strong>Descrizione tecnica</strong>
          <p style="margin: 0;">${descrizione || 'Nessuna descrizione disponibile'}</p>
        </div>

        <div class="dettagli">
          <div class="dettaglio">
            <strong>Misure</strong>
            <span>${misure || '-'}</span>
          </div>
          <div class="dettaglio">
            <strong>Tessuto</strong>
            <span>${tessuto || '-'}</span>
          </div>
          <div class="dettaglio">
            <strong>Colore</strong>
            <span>${colore || '-'}</span>
          </div>
          <div class="dettaglio">
            <strong>Accessori</strong>
            <span>${accessori || '-'}</span>
          </div>
        </div>

        <div class="condizioni">
          <div class="condizione">
            <h4>Tempi e luogo di consegna</h4>
            <p>La consegna del prodotto avverra entro il <strong>${dataConsegna ? new Date(dataConsegna).toLocaleDateString('it-IT') : '___/___/______'}</strong>${indirizzoConsegna ? ` presso <strong>${indirizzoConsegna}</strong>` : ''}, salvo cause di forza maggiore.</p>
          </div>
          <div class="condizione">
            <h4>Garanzia</h4>
            <p>${garanzia || 'Garanzia standard di legge.'}</p>
          </div>
          ${note ? `
          <div class="condizione">
            <h4>Note aggiuntive</h4>
            <p>${note}</p>
          </div>
          ` : ''}
        </div>

        ${prezzo ? `
          <div class="prezzo-box">
            <p>Corrispettivo totale concordato</p>
            <p class="totale">Euro ${prezzo}</p>
            ${acconto ? `
              <div class="riepilogo-pagamenti">
                <p>Acconto versato${dataAcconto ? ' il ' + new Date(dataAcconto).toLocaleDateString('it-IT') : ''}: <strong>Euro ${acconto}</strong></p>
                <p style="font-size: 12pt; margin-top: 0.3rem;">Saldo rimanente alla consegna: <strong>Euro ${saldo}</strong></p>
              </div>
            ` : ''}
            <p style="font-size: 8pt; margin-top: 0.5rem;">IVA esclusa / inclusa secondo regime fiscale</p>
          </div>
        ` : ''}

        <div class="pagamento-box">
          <h4>Condizioni di pagamento</h4>
          <p>${condizioniPagamento}</p>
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
          ${nomeNegozio} - ${indirizzo} ${telefono ? '- Tel: ' + telefono : ''} ${pIva ? '- P.IVA ' + pIva : ''}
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

  const contrattiFiltrati = contratti.filter(c => {
    if (!ricerca.trim()) return true;
    const q = ricerca.toLowerCase();
    return (
      (c.numero_contratto || '').toLowerCase().includes(q) ||
      (c.nome_cliente || '').toLowerCase().includes(q) ||
      (c.nome_prodotto || '').toLowerCase().includes(q)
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

  const statoLabel = {
    bozza: { bg: '#f5f5f5', color: '#666' },
    firmato: { bg: '#e8f5e9', color: '#2e7d32' },
    in_produzione: { bg: '#e3f2fd', color: '#1565c0' },
    consegnato: { bg: '#fff3e0', color: '#e65100' }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento contratti...</div>;
  }

  // MODALITA VISTA (Sola lettura)
  if (modalita === 'vista') {
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Dettaglio Contratto</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              N. <strong style={{ fontFamily: 'monospace' }}>{form.numeroContratto}</strong> del {new Date(form.dataContratto).toLocaleDateString('it-IT')}
              <span style={{
                marginLeft: '0.8rem',
                padding: '0.2rem 0.6rem',
                background: statoLabel[form.stato]?.bg || '#f5f5f5',
                color: statoLabel[form.stato]?.color || '#666',
                fontSize: '0.7rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                borderRadius: '3px'
              }}>
                {form.stato.replace('_', ' ')}
              </span>
            </p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna all'archivio</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Cliente</label>
            <div style={inputReadOnlyStyle}><strong>{form.nomeCliente}</strong></div>
          </div>
          <div>
            <label style={labelStyle}>Telefono Cliente</label>
            <div style={inputReadOnlyStyle}>{form.telefonoCliente || '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Indirizzo di Consegna</label>
            <div style={{ ...inputReadOnlyStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{form.indirizzoConsegna || '-'}</span>
              {form.indirizzoConsegna && (
                <button onClick={() => handleApriMaps(form.indirizzoConsegna)} style={buttonSmallStyle}>Apri Maps</button>
              )}
            </div>
          </div>
          <div>
            <label style={labelStyle}>Data Contratto</label>
            <div style={inputReadOnlyStyle}>{new Date(form.dataContratto).toLocaleDateString('it-IT')}</div>
          </div>
          <div>
            <label style={labelStyle}>Data Consegna Prevista</label>
            <div style={inputReadOnlyStyle}>{form.dataConsegna ? new Date(form.dataConsegna).toLocaleDateString('it-IT') : 'Da definire'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Prodotto</label>
            <div style={inputReadOnlyStyle}><strong>{form.nomeProdotto}</strong> {form.prodottoId ? `(${form.prodottoId})` : ''}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione Tecnica</label>
            <div style={{ ...inputReadOnlyStyle, minHeight: '60px', whiteSpace: 'pre-wrap' }}>{form.descrizione || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Misure</label>
            <div style={inputReadOnlyStyle}>{form.misure || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Prezzo Concordato (Euro)</label>
            <div style={inputReadOnlyStyle}>{form.prezzo ? `Euro ${form.prezzo}` : '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Acconto Versato (Euro)</label>
            <div style={inputReadOnlyStyle}>{form.acconto ? `Euro ${form.acconto}${form.dataAcconto ? ' (' + new Date(form.dataAcconto).toLocaleDateString('it-IT') + ')' : ''}` : '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Saldo Rimanente (Euro)</label>
            <div style={{ ...inputReadOnlyStyle, fontWeight: 'bold' }}>{form.saldo ? `Euro ${form.saldo}` : '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Tessuto Scelto</label>
            <div style={inputReadOnlyStyle}>{form.tessuto || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Colore Scelto</label>
            <div style={inputReadOnlyStyle}>{form.colore || '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Accessori</label>
            <div style={inputReadOnlyStyle}>{form.accessori || '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Condizioni di Pagamento</label>
            <div style={inputReadOnlyStyle}>{form.condizioniPagamento || '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Garanzia</label>
            <div style={inputReadOnlyStyle}>{form.garanzia || '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Note Aggiuntive</label>
            <div style={{ ...inputReadOnlyStyle, minHeight: '50px', whiteSpace: 'pre-wrap' }}>{form.note || '-'}</div>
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

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
          <button onClick={() => setModalita('form')} style={buttonStyle}>Modifica</button>
          <button onClick={() => handleStampaPDF(form)} style={buttonSecondaryStyle}>Stampa PDF</button>
          {form.telefonoCliente && (
            <button onClick={() => handleInviaWhatsApp(form)} style={buttonSecondaryStyle}>Invia WhatsApp</button>
          )}
          <button onClick={() => handleElimina(form.numeroContratto)} style={buttonDangerStyle}>Elimina</button>
        </div>
      </div>
    );
  }

  // MODALITA FORM (Creazione / Modifica)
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
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna all'archivio</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Data contratto</label>
            <input type="date" name="dataContratto" value={form.dataContratto} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Stato contratto</label>
            <select name="stato" value={form.stato} onChange={handleChange} style={inputStyle}>
              <option value="bozza">Bozza</option>
              <option value="firmato">Firmato</option>
              <option value="in_produzione">In produzione</option>
              <option value="consegnato">Consegnato</option>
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
            <label style={labelStyle}>Nome cliente *</label>
            <input type="text" name="nomeCliente" value={form.nomeCliente} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Telefono cliente</label>
            <input type="text" name="telefonoCliente" value={form.telefonoCliente} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Indirizzo di consegna</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="text" name="indirizzoConsegna" value={form.indirizzoConsegna} onChange={handleChange} style={inputStyle} placeholder="Via, CAP, Citta (es. Via Roma 10, Canicatti)" />
              {form.indirizzoConsegna && (
                <button type="button" onClick={() => handleApriMaps(form.indirizzoConsegna)} style={{ ...buttonSecondaryStyle, marginRight: 0, whiteSpace: 'nowrap' }}>Maps</button>
              )}
            </div>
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
            <label style={labelStyle}>Acconto versato (Euro)</label>
            <input type="text" name="acconto" value={form.acconto} onChange={handleChange} style={inputStyle} placeholder="0" />
          </div>
          <div>
            <label style={labelStyle}>Data acconto</label>
            <input type="date" name="dataAcconto" value={form.dataAcconto} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Saldo rimanente (Euro - calcolato in automatico)</label>
            <input type="text" name="saldo" value={form.saldo} onChange={handleChange} style={{ ...inputStyle, background: '#f8f8f8', fontWeight: 'bold' }} />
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
          <div>
            <label style={labelStyle}>Data consegna prevista</label>
            <input type="date" name="dataConsegna" value={form.dataConsegna} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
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
          <button onClick={() => setModalita(contrattoCorrente ? 'vista' : 'lista')} style={buttonSecondaryStyle}>Annulla</button>
        </div>
      </div>
    );
  }

  // MODALITA LISTA (Archivio)
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Archivio Contratti</h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            {contrattiFiltrati.length} {contrattiFiltrati.length === 1 ? 'contratto' : 'contratti'}
          </p>
        </div>
        <button onClick={handleNuovo} style={buttonStyle}>Nuovo contratto</button>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          value={ricerca}
          onChange={(e) => setRicerca(e.target.value)}
          placeholder="Cerca per numero contratto, cliente o modello..."
          style={{ width: '100%', maxWidth: '400px', padding: '0.7rem', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '0.9rem' }}
        />
      </div>

      {contrattiFiltrati.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
          Nessun contratto trovato. Clicca "Nuovo contratto" oppure converti un preventivo accettato.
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
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Totale / Saldo</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Stato</th>
                <th style={{ padding: '0.8rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Azioni</th>
              </tr>
            </thead>
            <tbody>
              {contrattiFiltrati.map(c => (
                <tr key={c.numero_contratto} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{c.numero_contratto}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{new Date(c.data_contratto).toLocaleDateString('it-IT')}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{c.nome_cliente}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.nome_prodotto}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>
                    {c.prezzo ? `Euro ${c.prezzo}` : '-'}
                    {c.acconto ? <div style={{ fontSize: '0.75rem', color: '#666' }}>Saldo: Euro {c.saldo || calcolaSaldo(c.prezzo, c.acconto)}</div> : null}
                  </td>
                  <td style={{ padding: '0.8rem' }}>
                    <span style={{
                      padding: '0.2rem 0.6rem',
                      background: statoLabel[c.stato]?.bg || '#f5f5f5',
                      color: statoLabel[c.stato]?.color || '#666',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderRadius: '3px'
                    }}>
                      {(c.stato || 'bozza').replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                    <button onClick={() => handleVedi(c)} style={buttonSmallStyle}>Vedi</button>
                    <button onClick={() => handleModifica(c)} style={buttonSmallStyle}>Modifica</button>
                    <button onClick={() => handleStampaPDF(c)} style={buttonSmallStyle}>PDF</button>
                    <button onClick={() => handleElimina(c.numero_contratto)} style={buttonSmallDangerStyle}>Elimina</button>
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

export default Contracts;
