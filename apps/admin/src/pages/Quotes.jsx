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
  const [ricerca, setRicerca] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    caricaDati();
  }, []);

  const caricaDati = () => {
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
  };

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
    acconto: '',
    dataAcconto: '',
    saldo: '',
    note: '',
    stato: 'bozza'
  };

  const [form, setForm] = useState(formVuoto);

  const calcolaSaldo = (prezzoStr, accontoStr) => {
    const p = parseFloat(String(prezzoStr || '').replace(',', '.'));
    const a = parseFloat(String(accontoStr || '').replace(',', '.'));
    if (isNaN(p)) return '';
    if (isNaN(a)) return p.toFixed(2);
    const diff = p - a;
    return diff >= 0 ? diff.toFixed(2) : '0.00';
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

  const mappaPreventivoDaDb = (prev) => ({
    numero: prev.numero,
    data: prev.data || new Date().toISOString().split('T')[0],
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
    acconto: prev.acconto || '',
    dataAcconto: prev.data_acconto || '',
    saldo: prev.saldo || calcolaSaldo(prev.prezzo, prev.acconto),
    note: prev.note || '',
    stato: prev.stato || 'bozza'
  });

  const handleSelezionaCliente = (e) => {
    const id = e.target.value;
    const cliente = clienti.find(c => c.id === id);
    if (cliente) {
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
        provinciaCliente: cliente.provincia || ''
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
      const nuovoPrezzo = prodotto.prezzo || '';
      setForm({
        ...form,
        prodottoId: id,
        nomeProdotto: prodotto.nome,
        descrizione: prodotto.descrizione || '',
        misure: prodotto.misure || '',
        tessuto: prodotto.tessuti ? prodotto.tessuti.split(',')[0].trim() : '',
        colore: prodotto.colori ? prodotto.colori.split(',')[0].trim() : '',
        accessori: '',
        prezzo: nuovoPrezzo,
        saldo: calcolaSaldo(nuovoPrezzo, form.acconto)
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
    setMessaggio('');
  };

  const handleVedi = (prev) => {
    const mappato = mappaPreventivoDaDb(prev);
    setForm(mappato);
    setPreventivoCorrente(prev.numero);
    setNumeroWhatsApp(mappato.telefonoCliente);
    setModalita('vista');
    setMessaggio('');
  };

  const handleModifica = (prev) => {
    const mappato = mappaPreventivoDaDb(prev);
    setForm(mappato);
    setPreventivoCorrente(prev.numero);
    setNumeroWhatsApp(mappato.telefonoCliente);
    setModalita('form');
    setMessaggio('');
  };

  const handleElimina = (numero) => {
    if (window.confirm('Eliminare definitivamente questo preventivo?')) {
      setSaving(true);
      fetch(`${API_URL}/api/preventivi/${encodeURIComponent(numero)}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          setPreventivi(preventivi.filter(p => p.numero !== numero));
          setSaving(false);
          setModalita('lista');
          setMessaggio('Preventivo eliminato');
          setTimeout(() => setMessaggio(''), 2000);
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
      acconto: form.acconto || null,
      dataAcconto: form.dataAcconto || null,
      saldo: form.saldo || null,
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
          setMessaggio('Preventivo salvato correttamente');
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

  const handleConvertiContratto = (prev) => {
    if (window.confirm('Convertire questo preventivo in contratto?')) {
      setSaving(true);
      const anno = new Date().getFullYear();
      const numeroContratto = `CON-${anno}-${Date.now().toString().slice(-6)}`;
      const nomeCli = prev.nome_cliente || prev.nomeCliente;
      const telCli = prev.telefono_cliente || prev.telefonoCliente;
      const indCli = [
        prev.indirizzo_cliente || prev.indirizzoCliente,
        prev.cap_cliente || prev.capCliente,
        prev.citta_cliente || prev.cittaCliente,
        prev.provincia_cliente || prev.provinciaCliente
      ].filter(Boolean).join(', ');
      const nomeProd = prev.nome_prodotto || prev.nomeProdotto;
      const prodId = prev.prodotto_id || prev.prodottoId;
      const accontoVal = prev.acconto || '';
      const dataAccontoVal = prev.data_acconto || prev.dataAcconto || '';
      const saldoVal = prev.saldo || calcolaSaldo(prev.prezzo, accontoVal);

      const contratto = {
        numeroContratto,
        dataContratto: new Date().toISOString().split('T')[0],
        nomeCliente: nomeCli,
        telefonoCliente: telCli,
        indirizzoConsegna: indCli || null,
        nomeProdotto: nomeProd,
        prodottoId: prodId,
        descrizione: prev.descrizione,
        misure: prev.misure,
        tessuto: prev.tessuto,
        colore: prev.colore,
        accessori: prev.accessori,
        prezzo: prev.prezzo,
        acconto: accontoVal || null,
        dataAcconto: dataAccontoVal || null,
        saldo: saldoVal || null,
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
            const payloadUpdate = {
              data: prev.data,
              clienteId: prev.cliente_id || prev.clienteId || null,
              nomeCliente: nomeCli,
              cognomeCliente: prev.cognome_cliente || prev.cognomeCliente || null,
              tipoCliente: prev.tipo_cliente || prev.tipoCliente || 'privato',
              aziendaCliente: prev.azienda_cliente || prev.aziendaCliente || null,
              telefonoCliente: telCli || null,
              emailCliente: prev.email_cliente || prev.emailCliente || null,
              indirizzoCliente: prev.indirizzo_cliente || prev.indirizzoCliente || null,
              cittaCliente: prev.citta_cliente || prev.cittaCliente || null,
              capCliente: prev.cap_cliente || prev.capCliente || null,
              provinciaCliente: prev.provincia_cliente || prev.provinciaCliente || null,
              prodottoId: prodId || null,
              nomeProdotto: nomeProd,
              descrizione: prev.descrizione || null,
              misure: prev.misure || null,
              tessuto: prev.tessuto || null,
              colore: prev.colore || null,
              accessori: prev.accessori || null,
              prezzo: prev.prezzo || null,
              acconto: accontoVal || null,
              dataAcconto: dataAccontoVal || null,
              saldo: saldoVal || null,
              note: prev.note || null,
              stato: 'convertito'
            };

            return fetch(`${API_URL}/api/preventivi/${encodeURIComponent(prev.numero)}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payloadUpdate)
            });
          }
          throw new Error('Errore nella creazione del contratto');
        })
        .then(() => {
          caricaDati();
          setMessaggio(`Preventivo convertito in contratto N. ${numeroContratto}`);
          setSaving(false);
          if (modalita === 'vista') {
            setForm({ ...form, stato: 'convertito' });
          }
        })
        .catch(err => {
          setMessaggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const apriGoogleMaps = (indirizzoCompleto) => {
    if (!indirizzoCompleto) return;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(indirizzoCompleto)}`, '_blank');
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
    const acconto = prev.acconto || '';
    const dataAcconto = prev.data_acconto || prev.dataAcconto || '';
    const saldo = prev.saldo || calcolaSaldo(prev.prezzo, acconto);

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
          .logo-area img { max-width: 150px; max-height: 80px; object-fit: contain; }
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
            ${acconto ? `<p style="margin-top: 0.6rem;">Acconto versato${dataAcconto ? ' il ' + new Date(dataAcconto).toLocaleDateString('it-IT') : ''}: <strong>Euro ${acconto}</strong></p>` : ''}
            ${acconto ? `<p>Saldo rimanente alla consegna: <strong>Euro ${saldo}</strong></p>` : ''}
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
          ${nomeNegozio} - ${indirizzoNegozio} ${telefonoNegozio ? '- Tel: ' + telefonoNegozio : ''} ${pIva ? '- P.IVA ' + pIva : ''}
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
    const indirizzoNegozio = negozio.indirizzo
      ? `${negozio.indirizzo}, ${negozio.citta || ''}`.trim()
      : 'Via Cimabue 13, Canicatti (AG)';
    const nomeCliente = prev.nome_cliente || prev.nomeCliente || 'Cliente';
    const messaggioTesto = `Gentile ${nomeCliente},\n\n` +
      `Le inviamo il preventivo N. ${prev.numero} relativo al modello "${prev.nome_prodotto || prev.nomeProdotto}".\n` +
      `Restiamo a disposizione per qualsiasi informazione.\n\n` +
      `Cordiali saluti,\n${nomeNegozio}\n${indirizzoNegozio}`;
    const numeroPulito = numero.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${numeroPulito}?text=${encodeURIComponent(messaggioTesto)}`, '_blank');
  };

  const preventiviFiltrati = preventivi.filter(p => {
    if (!ricerca.trim()) return true;
    const q = ricerca.toLowerCase();
    return (
      (p.numero || '').toLowerCase().includes(q) ||
      (p.nome_cliente || '').toLowerCase().includes(q) ||
      (p.nome_prodotto || '').toLowerCase().includes(q)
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
    inviato: { bg: '#e3f2fd', color: '#1565c0' },
    accettato: { bg: '#e8f5e9', color: '#2e7d32' },
    convertito: { bg: '#fff3e0', color: '#e65100' }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento preventivi...</div>;
  }

  if (modalita === 'vista') {
    const indirizzoCompleto = [form.indirizzoCliente, form.capCliente, form.cittaCliente, form.provinciaCliente].filter(Boolean).join(', ');
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Dettaglio Preventivo</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              N. <strong style={{ fontFamily: 'monospace' }}>{form.numero}</strong> del {new Date(form.data).toLocaleDateString('it-IT')}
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
                {form.stato}
              </span>
            </p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna all'archivio</button>
        </div>

        <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f8f8f8', border: '1px solid #e0e0e0', borderRadius: '4px' }}>
          <h3 style={{ fontFamily: 'serif', fontSize: '1.1rem', marginBottom: '1rem' }}>Cliente</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>Nome / Ragione Sociale</label>
              <div style={inputReadOnlyStyle}>{form.nomeCliente || '-'}</div>
            </div>
            <div>
              <label style={labelStyle}>Telefono</label>
              <div style={inputReadOnlyStyle}>{form.telefonoCliente || '-'}</div>
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <div style={inputReadOnlyStyle}>{form.emailCliente || '-'}</div>
            </div>
            <div>
              <label style={labelStyle}>Indirizzo</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div style={{ ...inputReadOnlyStyle, flex: 1 }}>{indirizzoCompleto || '-'}</div>
                {indirizzoCompleto && (
                  <button onClick={() => apriGoogleMaps(indirizzoCompleto)} style={buttonSmallStyle}>Maps</button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Prodotto</label>
            <div style={inputReadOnlyStyle}><strong>{form.nomeProdotto}</strong> {form.prodottoId ? `(${form.prodottoId})` : ''}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione</label>
            <div style={{ ...inputReadOnlyStyle, minHeight: '60px', whiteSpace: 'pre-wrap' }}>{form.descrizione || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Misure</label>
            <div style={inputReadOnlyStyle}>{form.misure || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Prezzo Totale (Euro)</label>
            <div style={inputReadOnlyStyle}>{form.prezzo ? `Euro ${form.prezzo}` : '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Acconto Versato (Euro)</label>
            <div style={inputReadOnlyStyle}>{form.acconto ? `Euro ${form.acconto}${form.dataAcconto ? ' (' + new Date(form.dataAcconto).toLocaleDateString('it-IT') + ')' : ''}` : '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Saldo Rimanente (Euro)</label>
            <div style={inputReadOnlyStyle}><strong>{form.saldo ? `Euro ${form.saldo}` : '-'}</strong></div>
          </div>
          <div>
            <label style={labelStyle}>Tessuto scelto</label>
            <div style={inputReadOnlyStyle}>{form.tessuto || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Colore scelto</label>
            <div style={inputReadOnlyStyle}>{form.colore || '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Accessori</label>
            <div style={inputReadOnlyStyle}>{form.accessori || '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Note</label>
            <div style={{ ...inputReadOnlyStyle, minHeight: '50px', whiteSpace: 'pre-wrap' }}>{form.note || '-'}</div>
          </div>
        </div>

        {messaggio && (
          <div style={{
            padding: '0.8rem',
            background: '#e8f5e9',
            color: '#2e7d32',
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
          <button onClick={() => handleInviaWhatsApp(form)} style={buttonSecondaryStyle}>Invia WhatsApp</button>
          {form.stato !== 'convertito' && (
            <button onClick={() => handleConvertiContratto(form)} style={buttonSecondaryStyle}>Converti in Contratto</button>
          )}
          <button onClick={() => handleElimina(form.numero)} style={buttonDangerStyle}>Elimina</button>
        </div>
      </div>
    );
  }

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
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna all'archivio</button>
        </div>

        <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f8f8f8', border: '1px solid #e0e0e0', borderRadius: '4px' }}>
          <h3 style={{ fontFamily: 'serif', fontSize: '1.1rem', marginBottom: '1rem', color: '#111' }}>Dati Cliente</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Seleziona cliente dall'archivio</label>
              <select value={form.clienteId} onChange={handleSelezionaCliente} style={inputStyle}>
                <option value="">-- Seleziona un cliente o compila manualmente --</option>
                {clienti.map(c => {
                  const nomeVis = c.tipo === 'azienda' ? (c.azienda || c.nome) : `${c.nome} ${c.cognome || ''}`.trim();
                  return <option key={c.id} value={c.id}>{nomeVis} {c.citta ? `(${c.citta})` : ''}</option>;
                })}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Nome / Ragione sociale *</label>
              <input type="text" name="nomeCliente" value={form.nomeCliente} onChange={handleChange} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Cognome (se privato)</label>
              <input type="text" name="cognomeCliente" value={form.cognomeCliente} onChange={handleChange} style={inputStyle} />
            </div>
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
            <label style={labelStyle}>Richiama prodotto dall'archivio *</label>
            <select name="prodottoId" value={form.prodottoId} onChange={handleSelezionaProdotto} style={inputStyle}>
              <option value="">-- Seleziona un modello dal catalogo --</option>
              {prodotti.map(p => (
                <option key={p.id} value={p.id}>{p.id} - {p.nome}</option>
              ))}
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Nome modello</label>
            <input type="text" name="nomeProdotto" value={form.nomeProdotto} onChange={handleChange} style={inputStyle} />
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
            <label style={labelStyle}>Prezzo Totale (Euro)</label>
            <input type="text" name="prezzo" value={form.prezzo} onChange={handleChange} placeholder="Es. 1850.00" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Acconto Versato (Euro)</label>
            <input type="text" name="acconto" value={form.acconto} onChange={handleChange} placeholder="Es. 500.00" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Data Acconto</label>
            <input type="date" name="dataAcconto" value={form.dataAcconto} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Saldo Rimanente (calcolato in automatico)</label>
            <input type="text" name="saldo" value={form.saldo} onChange={handleChange} style={{ ...inputStyle, background: '#f5f5f5', fontWeight: 'bold' }} />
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
          <button onClick={() => setModalita(preventivoCorrente ? 'vista' : 'lista')} style={buttonSecondaryStyle}>Annulla</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Archivio Preventivi</h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            {preventiviFiltrati.length} {preventiviFiltrati.length === 1 ? 'preventivo' : 'preventivi'}
          </p>
        </div>
        <button onClick={handleNuovo} style={buttonStyle}>Nuovo preventivo</button>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          value={ricerca}
          onChange={(e) => setRicerca(e.target.value)}
          placeholder="Cerca per numero, cliente o modello..."
          style={{ width: '100%', maxWidth: '400px', padding: '0.7rem', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '0.9rem' }}
        />
      </div>

      {preventiviFiltrati.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
          Nessun preventivo trovato. Clicca "Nuovo preventivo" per iniziare.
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
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Saldo</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Stato</th>
                <th style={{ padding: '0.8rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Azioni</th>
              </tr>
            </thead>
            <tbody>
              {preventiviFiltrati.map(p => (
                <tr key={p.numero} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{p.numero}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{new Date(p.data).toLocaleDateString('it-IT')}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{p.nome_cliente}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.nome_prodotto}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.prezzo ? `Euro ${p.prezzo}` : '-'}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.saldo ? `Euro ${p.saldo}` : (p.prezzo ? `Euro ${p.prezzo}` : '-')}</td>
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
                    <button onClick={() => handleVedi(p)} style={buttonSmallStyle}>Vedi</button>
                    <button onClick={() => handleModifica(p)} style={buttonSmallStyle}>Modifica</button>
                    <button onClick={() => handleStampaPDF(p)} style={buttonSmallStyle}>PDF</button>
                    <button onClick={() => handleElimina(p.numero)} style={buttonSmallDangerStyle}>Elimina</button>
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

export default Quotes;
