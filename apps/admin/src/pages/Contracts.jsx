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
  const [numeroWhatsAppCustom, setNumeroWhatsAppCustom] = useState('');
  const [numeroPosizioneWhatsApp, setNumeroPosizioneWhatsApp] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const oggi = new Date().toISOString().split('T')[0];

  const formVuoto = {
    numero: '',
    data: oggi,
    preventivo_numero: '',
    cliente_id: '',
    cliente_nome: '',
    cliente_telefono: '',
    cliente_email: '',
    cliente_indirizzo: '',
    cliente_cf_piva: '',
    consegna_via: '',
    consegna_citta: '',
    data_consegna: '',
    stato: 'Confermato',
    righe: [
      { prodotto_id: '', nome: '', tessuto: '', colore: '', misure: '', quantita: 1, prezzo: 0 }
    ],
    sconto: 0,
    iva: 22,
    acconto: 0,
    data_acconto: '',
    metodo_pagamento: 'Bonifico bancario',
    note: ''
  };

  const [form, setForm] = useState(formVuoto);

  useEffect(() => {
    caricaDati();
  }, []);

  const caricaDati = () => {
    Promise.all([
      fetch(`${API_URL}/api/contratti`, { cache: 'no-store' }).then(r => r.json()),
      fetch(`${API_URL}/api/clienti`, { cache: 'no-store' }).then(r => r.json()),
      fetch(`${API_URL}/api/prodotti`, { cache: 'no-store' }).then(r => r.json()),
      fetch(`${API_URL}/api/negozio`, { cache: 'no-store' }).then(r => r.json())
    ])
      .then(([contr, cli, prod, neg]) => {
        setContratti(contr || []);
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

  const generaNumero = () => {
    const anno = new Date().getFullYear();
    const progressivo = (contratti.length + 1).toString().padStart(3, '0');
    return `CTR-${anno}-${progressivo}`;
  };

  const parseRighe = (righeRaw) => {
    if (Array.isArray(righeRaw)) return righeRaw;
    if (typeof righeRaw === 'string') {
      try {
        const parsed = JSON.parse(righeRaw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  };

  const calcolaTotali = (datiForm = form) => {
    const righe = parseRighe(datiForm.righe);
    const imponibile = righe.reduce((acc, r) => {
      const q = parseFloat(r.quantita) || 0;
      const p = parseFloat(r.prezzo) || 0;
      return acc + q * p;
    }, 0);
    const scontoVal = parseFloat(datiForm.sconto) || 0;
    const imponibileScontato = Math.max(0, imponibile - scontoVal);
    const aliquotaIva = parseFloat(datiForm.iva) || 0;
    const importoIva = (imponibileScontato * aliquotaIva) / 100;
    const totale = imponibileScontato + importoIva;
    const accontoVal = parseFloat(datiForm.acconto) || 0;
    const saldo = Math.max(0, totale - accontoVal);
    return {
      imponibile,
      imponibileScontato,
      importoIva,
      totale,
      acconto: accontoVal,
      saldo
    };
  };

  const handleNuovo = () => {
    setForm({
      ...formVuoto,
      numero: generaNumero(),
      data: new Date().toISOString().split('T')[0],
      righe: [{ prodotto_id: '', nome: '', tessuto: '', colore: '', misure: '', quantita: 1, prezzo: 0 }]
    });
    setContrattoCorrente(null);
    setNumeroWhatsAppCustom('');
    setNumeroPosizioneWhatsApp('');
    setModalita('form');
    setMessaggio('');
  };

  const preparaFormDaContratto = (c) => {
    const righeParsed = parseRighe(c.righe);
    const indParts = (c.cliente_indirizzo || '').split(',');
    const defaultVia = c.consegna_via !== undefined ? c.consegna_via : (indParts[0] || '').trim();
    const defaultCitta = c.consegna_citta !== undefined ? c.consegna_citta : indParts.slice(1).join(',').trim();

    return {
      numero: c.numero,
      data: c.data || oggi,
      preventivo_numero: c.preventivo_numero || '',
      cliente_id: c.cliente_id || '',
      cliente_nome: c.cliente_nome || '',
      cliente_telefono: c.cliente_telefono || '',
      cliente_email: c.cliente_email || '',
      cliente_indirizzo: c.cliente_indirizzo || '',
      cliente_cf_piva: c.cliente_cf_piva || '',
      consegna_via: defaultVia,
      consegna_citta: defaultCitta,
      data_consegna: c.data_consegna || '',
      stato: c.stato || 'Confermato',
      righe: righeParsed.length > 0 ? righeParsed : [{ prodotto_id: '', nome: '', tessuto: '', colore: '', misure: '', quantita: 1, prezzo: 0 }],
      sconto: c.sconto || 0,
      iva: c.iva !== undefined && c.iva !== null ? c.iva : 22,
      acconto: c.acconto || 0,
      data_acconto: c.data_acconto || '',
      metodo_pagamento: c.metodo_pagamento || 'Bonifico bancario',
      note: c.note || ''
    };
  };

  const handleVedi = (c) => {
    const dati = preparaFormDaContratto(c);
    setForm(dati);
    setContrattoCorrente(c.numero);
    setNumeroWhatsAppCustom(dati.cliente_telefono || '');
    setNumeroPosizioneWhatsApp('');
    setModalita('vista');
    setMessaggio('');
  };

  const handleModifica = (c) => {
    const dati = preparaFormDaContratto(c);
    setForm(dati);
    setContrattoCorrente(c.numero);
    setNumeroWhatsAppCustom(dati.cliente_telefono || '');
    setNumeroPosizioneWhatsApp('');
    setModalita('form');
    setMessaggio('');
  };

  const handleSelezionaCliente = (e) => {
    const idSel = e.target.value;
    if (!idSel) {
      setForm({ ...form, cliente_id: '' });
      return;
    }
    const cli = clienti.find(c => String(c.id) === String(idSel));
    if (cli) {
      const nomeCompleto = cli.tipo === 'Azienda'
        ? (cli.ragione_sociale || cli.nome || '')
        : `${cli.nome || ''} ${cli.cognome || ''}`.trim();
      const indirizzoCompleto = [cli.indirizzo, cli.cap, cli.citta, cli.provincia ? `(${cli.provincia})` : '']
        .filter(Boolean)
        .join(' ');
      const cfPiva = [cli.codice_fiscale, cli.partita_iva].filter(Boolean).join(' / ');
      const cittaCompleta = [cli.cap, cli.citta, cli.provincia ? `(${cli.provincia})` : ''].filter(Boolean).join(' ');

      setForm({
        ...form,
        cliente_id: cli.id,
        cliente_nome: nomeCompleto,
        cliente_telefono: cli.telefono || '',
        cliente_email: cli.email || '',
        cliente_indirizzo: indirizzoCompleto,
        cliente_cf_piva: cfPiva,
        consegna_via: cli.indirizzo || '',
        consegna_citta: cittaCompleta
      });
      setNumeroWhatsAppCustom(cli.telefono || '');
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const handleRigaChange = (index, field, value) => {
    const nuoveRighe = [...form.righe];
    if (field === 'prodotto_id') {
      const prod = prodotti.find(p => String(p.id) === String(value));
      if (prod) {
        nuoveRighe[index] = {
          ...nuoveRighe[index],
          prodotto_id: prod.id,
          nome: prod.nome || '',
          tessuto: prod.tessuti ? prod.tessuti.split(',')[0].trim() : '',
          colore: prod.colori ? prod.colori.split(',')[0].trim() : '',
          misure: prod.misure || '',
          prezzo: parseFloat(prod.prezzo) || 0
        };
      } else {
        nuoveRighe[index] = { ...nuoveRighe[index], prodotto_id: value };
      }
    } else {
      nuoveRighe[index] = { ...nuoveRighe[index], [field]: value };
    }
    setForm({ ...form, righe: nuoveRighe });
  };

  const aggiungiRiga = () => {
    setForm({
      ...form,
      righe: [...form.righe, { prodotto_id: '', nome: '', tessuto: '', colore: '', misure: '', quantita: 1, prezzo: 0 }]
    });
  };

  const rimuoviRiga = (index) => {
    if (form.righe.length <= 1) return;
    setForm({
      ...form,
      righe: form.righe.filter((_, i) => i !== index)
    });
  };

  const getIndirizzoConsegnaCompleto = (dati = form) => {
    return [dati.consegna_via, dati.consegna_citta].filter(Boolean).join(', ').trim() || dati.cliente_indirizzo || '';
  };

  const getLinkGoogleMaps = (dati = form) => {
    const ind = getIndirizzoConsegnaCompleto(dati);
    if (!ind) return '';
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ind)}`;
  };

  const handleApriMaps = (dati = form) => {
    const link = getLinkGoogleMaps(dati);
    if (!link) {
      alert('Inserisci prima la via e la città di consegna.');
      return;
    }
    window.open(link, '_blank');
  };

  const handleInviaPosizioneWhatsApp = (dati = form) => {
    const ind = getIndirizzoConsegnaCompleto(dati);
    if (!ind) {
      alert('Inserisci prima la via e la città di consegna.');
      return;
    }
    const linkMaps = getLinkGoogleMaps(dati);
    const telPulito = (numeroPosizioneWhatsApp || '').replace(/[^0-9+]/g, '');
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';

    const testo = [
      `*POSIZIONE CONSEGNA - ${nomeNegozio}*`,
      `Contratto: ${dati.numero}`,
      dati.data_consegna ? `Data consegna: ${dati.data_consegna}` : '',
      `Cliente: ${dati.cliente_nome || '-'}`,
      dati.cliente_telefono ? `Tel. Cliente: ${dati.cliente_telefono}` : '',
      `Indirizzo consegna: ${ind}`,
      `Link Google Maps: ${linkMaps}`
    ].filter(Boolean).join('\n');

    const urlWa = telPulito
      ? `https://wa.me/${telPulito.replace(/^\+/, '')}?text=${encodeURIComponent(testo)}`
      : `https://wa.me/?text=${encodeURIComponent(testo)}`;

    window.open(urlWa, '_blank');
  };

  const handleSalva = () => {
    if (!form.cliente_nome.trim()) {
      setMessaggio('Inserire o selezionare il nome del cliente');
      return;
    }

    setSaving(true);
    const totali = calcolaTotali(form);
    const isUpdate = Boolean(contrattoCorrente);
    const method = isUpdate ? 'PUT' : 'POST';
    const url = isUpdate
      ? `${API_URL}/api/contratti/${encodeURIComponent(form.numero.trim())}`
      : `${API_URL}/api/contratti`;

    const indirizzoConsegnaUnito = [form.consegna_via, form.consegna_citta].filter(Boolean).join(', ');

    const body = {
      numero: form.numero.trim(),
      data: form.data,
      preventivo_numero: form.preventivo_numero,
      cliente_id: form.cliente_id,
      cliente_nome: form.cliente_nome,
      cliente_telefono: form.cliente_telefono,
      cliente_email: form.cliente_email,
      cliente_indirizzo: indirizzoConsegnaUnito || form.cliente_indirizzo,
      cliente_cf_piva: form.cliente_cf_piva,
      consegna_via: form.consegna_via,
      consegna_citta: form.consegna_citta,
      data_consegna: form.data_consegna,
      stato: form.stato,
      righe: JSON.stringify(form.righe),
      sconto: parseFloat(form.sconto) || 0,
      iva: parseFloat(form.iva) || 0,
      acconto: parseFloat(form.acconto) || 0,
      data_acconto: form.data_acconto,
      totale: totali.totale,
      metodo_pagamento: form.metodo_pagamento,
      note: form.note
    };

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(res => res.json())
      .then(data => {
        if (data.ok) {
          setContrattoCorrente(form.numero.trim());
          caricaDati();
          setMessaggio('Contratto salvato correttamente');
          setSaving(false);
          setTimeout(() => setMessaggio(''), 2500);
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

  const handleElimina = (numero) => {
    if (window.confirm(`Eliminare definitivamente il contratto ${numero}?`)) {
      setSaving(true);
      fetch(`${API_URL}/api/contratti/${encodeURIComponent(numero.trim())}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          setContratti(contratti.filter(c => c.numero !== numero));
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

  const handleInviaWhatsApp = (dati = form, numeroCustom = '') => {
    const totali = calcolaTotali(dati);
    const righe = parseRighe(dati.righe);
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const indConsegna = getIndirizzoConsegnaCompleto(dati);

    const elencoProdotti = righe
      .filter(r => r.nome)
      .map(r => `- ${r.nome}${r.misure ? ` (${r.misure})` : ''}${r.tessuto ? ` - Tessuto: ${r.tessuto}` : ''}${r.colore ? ` - Colore: ${r.colore}` : ''} x${r.quantita}: Euro ${(parseFloat(r.quantita || 0) * parseFloat(r.prezzo || 0)).toFixed(2)}`)
      .join('\n');

    const testo = [
      `Gentile ${dati.cliente_nome || 'Cliente'},`,
      `Le inviamo il riepilogo del Contratto di Vendita *${dati.numero}* del ${dati.data} da *${nomeNegozio}*:`,
      '',
      elencoProdotti,
      '',
      `Totale Ordine: *Euro ${totali.totale.toFixed(2)}*`,
      totali.acconto > 0 ? `Acconto Versato${dati.data_acconto ? ` (${dati.data_acconto})` : ''}: Euro ${totali.acconto.toFixed(2)}` : '',
      `Saldo alla Consegna: *Euro ${totali.saldo.toFixed(2)}*`,
      dati.data_consegna ? `Data consegna prevista: ${dati.data_consegna}` : '',
      indConsegna ? `Indirizzo consegna: ${indConsegna}` : '',
      '',
      'Grazie per averci scelto!'
    ].filter(Boolean).join('\n');

    const dest = (numeroCustom || dati.cliente_telefono || '').replace(/[^0-9+]/g, '');
    const urlWa = dest
      ? `https://wa.me/${dest.replace(/^\+/, '')}?text=${encodeURIComponent(testo)}`
      : `https://wa.me/?text=${encodeURIComponent(testo)}`;

    window.open(urlWa, '_blank');
  };

  const handleStampaPDF = (datiRaw = form) => {
    const dati = datiRaw.righe ? datiRaw : preparaFormDaContratto(datiRaw);
    const totali = calcolaTotali(dati);
    const righe = parseRighe(dati.righe);
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const indConsegna = getIndirizzoConsegnaCompleto(dati);

    const righeHtml = righe.map(r => {
      const sub = (parseFloat(r.quantita) || 0) * (parseFloat(r.prezzo) || 0);
      return `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #ddd;">
            <strong>${r.nome || '-'}</strong>
            ${r.misure ? `<div style="font-size:12px;color:#555;">Misure: ${r.misure}</div>` : ''}
            ${(r.tessuto || r.colore) ? `<div style="font-size:12px;color:#555;">Finitura: ${[r.tessuto, r.colore].filter(Boolean).join(' - ')}</div>` : ''}
          </td>
          <td style="padding:10px;border-bottom:1px solid #ddd;text-align:center;">${r.quantita || 1}</td>
          <td style="padding:10px;border-bottom:1px solid #ddd;text-align:right;">Euro ${(parseFloat(r.prezzo) || 0).toFixed(2)}</td>
          <td style="padding:10px;border-bottom:1px solid #ddd;text-align:right;">Euro ${sub.toFixed(2)}</td>
        </tr>
      `;
    }).join('');

    const finestra = window.open('', '_blank');
    finestra.document.write(`
      <html>
        <head>
          <title>Contratto ${dati.numero} - ${nomeNegozio}</title>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #111; padding: 35px; max-width: 820px; margin: 0 auto; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 18px; margin-bottom: 25px; }
            .logo { max-height: 75px; margin-bottom: 8px; }
            .box { background: #f8f8f8; padding: 14px; border: 1px solid #e0e0e0; border-radius: 4px; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th { background: #111; color: #fff; text-align: left; padding: 10px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
            .totali { width: 320px; margin-left: auto; border-top: 2px solid #111; padding-top: 10px; }
            .tot-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 14px; }
            .tot-grand { font-size: 17px; font-weight: bold; border-top: 1px solid #ccc; padding-top: 8px; margin-top: 5px; }
            .firme { display: flex; justify-content: space-between; margin-top: 45px; padding-top: 20px; }
            .firma-box { width: 42%; border-top: 1px solid #111; padding-top: 8px; text-align: center; font-size: 13px; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="no-print" style="margin-bottom:20px;text-align:right;">
            <button onclick="window.print()" style="padding:10px 20px;background:#111;color:#fff;border:none;cursor:pointer;font-size:13px;text-transform:uppercase;">Stampa / Salva PDF</button>
          </div>
          <div class="header">
            <div>
              ${negozio.logo ? `<img src="${negozio.logo}" class="logo" /><br/>` : ''}
              <strong style="font-size:18px;font-family:Georgia,serif;">${nomeNegozio}</strong>
              <div style="font-size:13px;color:#444;margin-top:4px;">
                ${negozio.indirizzo || ''}<br/>
                ${negozio.telefono ? `Tel: ${negozio.telefono} ` : ''}${negozio.email ? `- Email: ${negozio.email}` : ''}<br/>
                ${negozio.partita_iva ? `P.IVA: ${negozio.partita_iva}` : ''}
              </div>
            </div>
            <div style="text-align:right;">
              <h2 style="margin:0;font-family:Georgia,serif;font-size:22px;">CONTRATTO DI VENDITA</h2>
              <div style="font-size:14px;margin-top:6px;">N. <strong>${dati.numero}</strong></div>
              <div style="font-size:13px;color:#555;">Data: ${dati.data}</div>
              ${dati.preventivo_numero ? `<div style="font-size:12px;color:#555;">Rif. Preventivo: ${dati.preventivo_numero}</div>` : ''}
            </div>
          </div>

          <div style="display:flex;gap:16px;margin-bottom:20px;">
            <div class="box" style="flex:1;margin-bottom:0;">
              <div style="font-size:11px;text-transform:uppercase;color:#666;margin-bottom:4px;">Dati Cliente</div>
              <strong style="font-size:15px;">${dati.cliente_nome || '-'}</strong>
              <div style="font-size:13px;color:#333;margin-top:4px;">
                ${dati.cliente_cf_piva ? `CF/P.IVA: ${dati.cliente_cf_piva}<br/>` : ''}
                ${dati.cliente_telefono ? `Tel: ${dati.cliente_telefono}<br/>` : ''}
                ${dati.cliente_email ? `Email: ${dati.cliente_email}` : ''}
              </div>
            </div>
            <div class="box" style="flex:1;margin-bottom:0;">
              <div style="font-size:11px;text-transform:uppercase;color:#666;margin-bottom:4px;">Destinazione Consegna</div>
              <strong style="font-size:14px;">${indConsegna || 'Da definire'}</strong>
              <div style="font-size:13px;color:#333;margin-top:6px;">
                Data consegna prevista: <strong>${dati.data_consegna || 'Da concordare'}</strong><br/>
                Pagamento: ${dati.metodo_pagamento || '-'}
              </div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Articolo e Specifiche</th>
                <th style="text-align:center;">Q.tà</th>
                <th style="text-align:right;">Prezzo Unit.</th>
                <th style="text-align:right;">Totale</th>
              </tr>
            </thead>
            <tbody>
              ${righeHtml}
            </tbody>
          </table>

          <div class="totali">
            <div class="tot-row"><span>Imponibile:</span><span>Euro ${totali.imponibile.toFixed(2)}</span></div>
            ${parseFloat(dati.sconto) > 0 ? `<div class="tot-row"><span>Sconto:</span><span>- Euro ${parseFloat(dati.sconto).toFixed(2)}</span></div>` : ''}
            <div class="tot-row"><span>IVA (${dati.iva}%):</span><span>Euro ${totali.importoIva.toFixed(2)}</span></div>
            <div class="tot-row tot-grand"><span>TOTALE CONTRATTO:</span><span>Euro ${totali.totale.toFixed(2)}</span></div>
            <div class="tot-row" style="color:#1b5e20;">
              <span>Acconto Versato${dati.data_acconto ? ` (${dati.data_acconto})` : ''}:</span>
              <span>Euro ${totali.acconto.toFixed(2)}</span>
            </div>
            <div class="tot-row" style="font-weight:bold;font-size:15px;border-top:1px dashed #999;padding-top:6px;">
              <span>SALDO ALLA CONSEGNA:</span>
              <span>Euro ${totali.saldo.toFixed(2)}</span>
            </div>
          </div>

          ${negozio.iban ? `<div style="margin-top:20px;font-size:12px;color:#444;">Coordinate Bancarie (IBAN): <strong>${negozio.iban}</strong></div>` : ''}
          ${dati.note ? `<div class="box" style="margin-top:18px;font-size:13px;"><strong>Note e Condizioni:</strong><br/>${dati.note.replace(/\n/g, '<br/>')}</div>` : ''}

          <div class="firme">
            <div class="firma-box">Timbro e Firma ${nomeNegozio}</div>
            <div class="firma-box">Firma del Cliente per Accettazione</div>
          </div>
        </body>
      </html>
    `);
    finestra.document.close();
  };

  const contrattiFiltrati = contratti.filter(c => {
    if (!ricerca.trim()) return true;
    const q = ricerca.toLowerCase();
    return (
      (c.numero || '').toLowerCase().includes(q) ||
      (c.cliente_nome || '').toLowerCase().includes(q) ||
      (c.stato || '').toLowerCase().includes(q)
    );
  });

  const inputStyle = {
    width: '100%',
    padding: '0.65rem',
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
    fontSize: '0.72rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#555',
    marginBottom: '0.35rem',
    fontWeight: '600'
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

  // VISTA DETTAGLIO CONTRATTO (SEMPRE MODIFICABILE + PDF + WHATSAPP + POSIZIONE MAPS)
  if (modalita === 'vista') {
    const totali = calcolaTotali(form);
    const indConsegna = getIndirizzoConsegnaCompleto(form);

    return (
      <div style={{ maxWidth: '960px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.2rem' }}>Contratto {form.numero}</h2>
            <p style={{ color: '#666', fontSize: '0.9rem', margin: 0 }}>
              Data: <strong>{form.data}</strong> | Stato: <strong>{form.stato}</strong>
              {form.preventivo_numero ? ` | Rif. Preventivo: ${form.preventivo_numero}` : ''}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button onClick={() => setModalita('form')} style={buttonStyle}>Modifica Contratto</button>
            <button onClick={() => handleStampaPDF(form)} style={buttonSecondaryStyle}>Stampa / Salva PDF</button>
            <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna all'elenco</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ padding: '1rem', border: '1px solid #e0e0e0', borderRadius: '4px', background: '#fafafa' }}>
            <label style={labelStyle}>Cliente</label>
            <div style={{ fontWeight: 'bold', fontSize: '1rem', marginBottom: '0.3rem' }}>{form.cliente_nome || '-'}</div>
            <div style={{ fontSize: '0.88rem', color: '#444' }}>
              {form.cliente_cf_piva && <div>CF/P.IVA: {form.cliente_cf_piva}</div>}
              {form.cliente_telefono && <div>Tel: {form.cliente_telefono}</div>}
              {form.cliente_email && <div>Email: {form.cliente_email}</div>}
            </div>
          </div>

          <div style={{ padding: '1rem', border: '2px solid #111', borderRadius: '4px', background: '#f9f9f9' }}>
            <label style={labelStyle}>Consegna in Via e Città</label>
            <div style={{ fontWeight: 'bold', fontSize: '0.95rem', marginBottom: '0.4rem' }}>{indConsegna || 'Non specificata'}</div>
            <div style={{ fontSize: '0.85rem', color: '#444', marginBottom: '0.7rem' }}>
              Data consegna: <strong>{form.data_consegna || 'Da definire'}</strong>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <button onClick={() => handleApriMaps(form)} style={buttonStyle}>Apri Maps</button>
              <input
                type="text"
                placeholder="Cellulare per posizione..."
                value={numeroPosizioneWhatsApp}
                onChange={e => setNumeroPosizioneWhatsApp(e.target.value)}
                style={{ ...inputStyle, width: '175px', padding: '0.45rem', fontSize: '0.82rem' }}
              />
              <button onClick={() => handleInviaPosizioneWhatsApp(form)} style={buttonSecondaryStyle}>Invia Posizione WhatsApp</button>
            </div>
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.5rem', border: '1px solid #e0e0e0' }}>
          <thead>
            <tr style={{ background: '#111', color: '#fff', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '0.7rem', textAlign: 'left' }}>Articolo</th>
              <th style={{ padding: '0.7rem', textAlign: 'left' }}>Tessuto / Colore / Misure</th>
              <th style={{ padding: '0.7rem', textAlign: 'center' }}>Q.tà</th>
              <th style={{ padding: '0.7rem', textAlign: 'right' }}>Prezzo</th>
              <th style={{ padding: '0.7rem', textAlign: 'right' }}>Subtotale</th>
            </tr>
          </thead>
          <tbody>
            {parseRighe(form.righe).map((r, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '0.7rem', fontWeight: '500' }}>{r.nome || '-'}</td>
                <td style={{ padding: '0.7rem', fontSize: '0.85rem', color: '#555' }}>
                  {[r.tessuto, r.colore, r.misure].filter(Boolean).join(' | ') || '-'}
                </td>
                <td style={{ padding: '0.7rem', textAlign: 'center' }}>{r.quantita}</td>
                <td style={{ padding: '0.7rem', textAlign: 'right' }}>Euro {parseFloat(r.prezzo || 0).toFixed(2)}</td>
                <td style={{ padding: '0.7rem', textAlign: 'right', fontWeight: '500' }}>
                  Euro {(parseFloat(r.quantita || 0) * parseFloat(r.prezzo || 0)).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2rem' }}>
          <div style={{ flex: 1, minWidth: '260px' }}>
            <label style={labelStyle}>Pagamento e Note</label>
            <div style={inputReadOnlyStyle}>
              <div><strong>Metodo:</strong> {form.metodo_pagamento}</div>
              {form.note && <div style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap' }}>{form.note}</div>}
            </div>
          </div>

          <div style={{ width: '320px', padding: '1rem', border: '1px solid #ddd', borderRadius: '4px', background: '#fafafa' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
              <span>Imponibile:</span><span>Euro {totali.imponibile.toFixed(2)}</span>
            </div>
            {parseFloat(form.sconto) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span>Sconto:</span><span>- Euro {parseFloat(form.sconto).toFixed(2)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
              <span>IVA ({form.iva}%):</span><span>Euro {totali.importoIva.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.05rem', borderTop: '1px solid #ccc', paddingTop: '0.5rem', marginTop: '0.4rem' }}>
              <span>TOTALE CONTRATTO:</span><span>Euro {totali.totale.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#1b5e20', marginTop: '0.4rem' }}>
              <span>Acconto{form.data_acconto ? ` (${form.data_acconto})` : ''}:</span><span>Euro {totali.acconto.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginTop: '0.4rem', borderTop: '1px dashed #aaa', paddingTop: '0.4rem' }}>
              <span>SALDO CONSEGNA:</span><span>Euro {totali.saldo.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', borderTop: '1px solid #eee', paddingTop: '1.2rem' }}>
          <button onClick={() => setModalita('form')} style={buttonStyle}>Modifica</button>
          <button onClick={() => handleStampaPDF(form)} style={buttonSecondaryStyle}>Stampa / Salva PDF</button>
          <input
            type="text"
            placeholder="Numero WhatsApp riepilogo..."
            value={numeroWhatsAppCustom}
            onChange={e => setNumeroWhatsAppCustom(e.target.value)}
            style={{ ...inputStyle, width: '210px', padding: '0.55rem' }}
          />
          <button onClick={() => handleInviaWhatsApp(form, numeroWhatsAppCustom)} style={buttonSecondaryStyle}>Invia Riepilogo WhatsApp</button>
          <button onClick={() => handleElimina(form.numero)} style={buttonDangerStyle}>Elimina</button>
        </div>
      </div>
    );
  }

  // MODALITA FORM (NUOVO O MODIFICA CONTRATTO)
  if (modalita === 'form') {
    const totali = calcolaTotali(form);

    return (
      <div style={{ maxWidth: '980px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.8rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.2rem' }}>
              {contrattoCorrente ? `Modifica Contratto ${form.numero}` : 'Nuovo Contratto di Vendita'}
            </h2>
            <p style={{ color: '#666', fontSize: '0.88rem', margin: 0 }}>
              Tutti i campi sono sempre modificabili e pronti per la stampa PDF o l'invio su WhatsApp.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            <button onClick={() => handleStampaPDF(form)} style={buttonSecondaryStyle}>Stampa / Salva PDF</button>
            <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna all'elenco</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Numero Contratto</label>
            <input type="text" name="numero" value={form.numero} onChange={handleChange} readOnly={Boolean(contrattoCorrente)} style={contrattoCorrente ? inputReadOnlyStyle : inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Data Contratto</label>
            <input type="date" name="data" value={form.data} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Data Consegna Prevista</label>
            <input type="date" name="data_consegna" value={form.data_consegna} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Stato</label>
            <select name="stato" value={form.stato} onChange={handleChange} style={inputStyle}>
              <option value="Confermato">Confermato</option>
              <option value="In Produzione">In Produzione</option>
              <option value="Pronto">Pronto</option>
              <option value="Consegnato">Consegnato</option>
            </select>
          </div>
        </div>

        {/* SEZIONE CLIENTE */}
        <div style={{ padding: '1.2rem', border: '1px solid #e0e0e0', borderRadius: '4px', background: '#fafafa', marginBottom: '1.5rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Seleziona Cliente dall'Anagrafica (oppure compila sotto)</label>
            <select value={form.cliente_id} onChange={handleSelezionaCliente} style={inputStyle}>
              <option value="">-- Seleziona un cliente registrato --</option>
              {clienti.map(c => {
                const labelCli = c.tipo === 'Azienda'
                  ? `${c.ragione_sociale || c.nome} (Azienda)`
                  : `${c.nome || ''} ${c.cognome || ''}`.trim();
                return <option key={c.id} value={c.id}>{labelCli} - {c.citta || ''}</option>;
              })}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>Nome / Ragione Sociale Cliente *</label>
              <input type="text" name="cliente_nome" value={form.cliente_nome} onChange={handleChange} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Telefono / Cellulare</label>
              <input type="text" name="cliente_telefono" value={form.cliente_telefono} onChange={handleChange} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Codice Fiscale / P.IVA</label>
              <input type="text" name="cliente_cf_piva" value={form.cliente_cf_piva} onChange={handleChange} style={inputStyle} />
            </div>
          </div>
        </div>

        {/* RIQUADRO EVIDENZIATO CONSEGNA IN VIA E CITTA + MAPS + INVIO POSIZIONE WHATSAPP */}
        <div style={{ padding: '1.2rem', border: '2px solid #111', borderRadius: '6px', background: '#f5f5f5', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#111' }}>
              Destinazione Consegna, Verifica Maps e Invio Posizione WhatsApp
            </span>
            <button type="button" onClick={() => handleApriMaps(form)} style={buttonStyle}>
              Apri Posizione su Maps
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={labelStyle}>Consegna in Via / Piazza e Civico</label>
              <input
                type="text"
                name="consegna_via"
                value={form.consegna_via}
                onChange={handleChange}
                placeholder="Es. Via Roma 45"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Città / Comune</label>
              <input
                type="text"
                name="consegna_citta"
                value={form.consegna_citta}
                onChange={handleChange}
                placeholder="Es. Canicattì (AG)"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap', borderTop: '1px solid #ddd', paddingTop: '0.8rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#333' }}>Manda posizione via WhatsApp al numero:</span>
            <input
              type="text"
              value={numeroPosizioneWhatsApp}
              onChange={e => setNumeroPosizioneWhatsApp(e.target.value)}
              placeholder="Inserisci cellulare (es. 3291234567)"
              style={{ ...inputStyle, width: '240px', padding: '0.5rem' }}
            />
            <button type="button" onClick={() => handleInviaPosizioneWhatsApp(form)} style={buttonSecondaryStyle}>
              Invia Posizione WhatsApp
            </button>
          </div>
        </div>

        {/* RIGHE PRODOTTI */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <label style={{ ...labelStyle, marginBottom: 0 }}>Articoli in Contratto</label>
            <button type="button" onClick={aggiungiRiga} style={buttonSmallStyle}>+ Aggiungi Riga</button>
          </div>

          {form.righe.map((r, idx) => (
            <div key={idx} style={{ padding: '0.9rem', border: '1px solid #e0e0e0', borderRadius: '4px', marginBottom: '0.8rem', background: '#fff' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 2fr 1fr 1fr', gap: '0.7rem', marginBottom: '0.7rem' }}>
                <div>
                  <label style={labelStyle}>Modello Catalogo</label>
                  <select value={r.prodotto_id} onChange={e => handleRigaChange(idx, 'prodotto_id', e.target.value)} style={inputStyle}>
                    <option value="">-- Personalizzato --</option>
                    {prodotti.map(p => <option key={p.id} value={p.id}>{p.id} - {p.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Descrizione Articolo</label>
                  <input type="text" value={r.nome} onChange={e => handleRigaChange(idx, 'nome', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Tessuto</label>
                  <input type="text" value={r.tessuto} onChange={e => handleRigaChange(idx, 'tessuto', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Colore</label>
                  <input type="text" value={r.colore} onChange={e => handleRigaChange(idx, 'colore', e.target.value)} style={inputStyle} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 0.8fr 1fr 1fr auto', gap: '0.7rem', alignItems: 'end' }}>
                <div>
                  <label style={labelStyle}>Misure</label>
                  <input type="text" value={r.misure} onChange={e => handleRigaChange(idx, 'misure', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Q.tà</label>
                  <input type="number" min="1" value={r.quantita} onChange={e => handleRigaChange(idx, 'quantita', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Prezzo Unit. (Euro)</label>
                  <input type="number" step="0.01" value={r.prezzo} onChange={e => handleRigaChange(idx, 'prezzo', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Subtotale</label>
                  <div style={inputReadOnlyStyle}>
                    Euro {((parseFloat(r.quantita) || 0) * (parseFloat(r.prezzo) || 0)).toFixed(2)}
                  </div>
                </div>
                <div>
                  {form.righe.length > 1 && (
                    <button type="button" onClick={() => rimuoviRiga(idx)} style={buttonSmallDangerStyle}>Rimuovi</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* TOTALI, ACCONTO, SALDO E PAGAMENTO */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginBottom: '0.8rem' }}>
              <div>
                <label style={labelStyle}>Sconto (Euro)</label>
                <input type="number" step="0.01" name="sconto" value={form.sconto} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Aliquota IVA (%)</label>
                <input type="number" name="iva" value={form.iva} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Acconto Versato (Euro)</label>
                <input type="number" step="0.01" name="acconto" value={form.acconto} onChange={handleChange} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Data Acconto</label>
                <input type="date" name="data_acconto" value={form.data_acconto} onChange={handleChange} style={inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: '0.8rem' }}>
              <label style={labelStyle}>Metodo di Pagamento</label>
              <input type="text" name="metodo_pagamento" value={form.metodo_pagamento} onChange={handleChange} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>Note Contrattuali</label>
              <textarea name="note" rows="3" value={form.note} onChange={handleChange} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
          </div>

          <div style={{ padding: '1.2rem', border: '1px solid #ddd', borderRadius: '4px', background: '#fafafa', height: 'fit-content' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span>Imponibile:</span><span>Euro {totali.imponibile.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span>IVA ({form.iva}%):</span><span>Euro {totali.importoIva.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.15rem', borderTop: '2px solid #111', paddingTop: '0.6rem', marginTop: '0.5rem' }}>
              <span>TOTALE CONTRATTO:</span><span>Euro {totali.totale.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#1b5e20', marginTop: '0.6rem' }}>
              <span>Acconto Versato:</span><span>- Euro {totali.acconto.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.05rem', borderTop: '1px dashed #999', paddingTop: '0.6rem', marginTop: '0.5rem' }}>
              <span>SALDO ALLA CONSEGNA:</span><span>Euro {totali.saldo.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* BARRA AZIONI SALVATAGGIO, PDF E WHATSAPP */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', borderTop: '1px solid #eee', paddingTop: '1.2rem' }}>
          <button type="button" onClick={handleSalva} disabled={saving} style={buttonStyle}>
            {saving ? 'Salvataggio...' : 'Salva Contratto'}
          </button>
          <button type="button" onClick={() => handleStampaPDF(form)} style={buttonSecondaryStyle}>
            Stampa / Salva PDF
          </button>
          <input
            type="text"
            placeholder="Numero WhatsApp..."
            value={numeroWhatsAppCustom}
            onChange={e => setNumeroWhatsAppCustom(e.target.value)}
            style={{ ...inputStyle, width: '190px', padding: '0.55rem' }}
          />
          <button type="button" onClick={() => handleInviaWhatsApp(form, numeroWhatsAppCustom)} style={buttonSecondaryStyle}>
            Invia WhatsApp
          </button>
          <button type="button" onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>
            Chiudi
          </button>
        </div>

        {messaggio && (
          <div style={{ marginTop: '1rem', padding: '0.8rem', background: messaggio.includes('Errore') ? '#ffebee' : '#e8f5e9', color: messaggio.includes('Errore') ? '#c62828' : '#2e7d32', borderRadius: '4px', fontSize: '0.9rem' }}>
            {messaggio}
          </div>
        )}
      </div>
    );
  }

  // MODALITA LISTA CONTRATTI
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.2rem' }}>Contratti di Vendita</h2>
          <p style={{ color: '#666', fontSize: '0.9rem', margin: 0 }}>{contratti.length} contratti registrati in archivio</p>
        </div>
        <button onClick={handleNuovo} style={buttonStyle}>+ Nuovo Contratto</button>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          placeholder="Cerca per numero contratto, cliente o stato..."
          value={ricerca}
          onChange={e => setRicerca(e.target.value)}
          style={{ ...inputStyle, maxWidth: '420px' }}
        />
      </div>

      {messaggio && (
        <div style={{ marginBottom: '1rem', padding: '0.8rem', background: '#e8f5e9', color: '#2e7d32', borderRadius: '4px', fontSize: '0.9rem' }}>
          {messaggio}
        </div>
      )}

      {contrattiFiltrati.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', border: '1px solid #e0e0e0', borderRadius: '4px', color: '#888' }}>
          Nessun contratto trovato. Clicca su "+ Nuovo Contratto" per crearne uno.
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #e0e0e0' }}>
            <thead>
              <tr style={{ background: '#f8f8f8', borderBottom: '2px solid #111', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.8rem', textAlign: 'left' }}>Numero</th>
                <th style={{ padding: '0.8rem', textAlign: 'left' }}>Data</th>
                <th style={{ padding: '0.8rem', textAlign: 'left' }}>Cliente</th>
                <th style={{ padding: '0.8rem', textAlign: 'left' }}>Consegna</th>
                <th style={{ padding: '0.8rem', textAlign: 'right' }}>Totale</th>
                <th style={{ padding: '0.8rem', textAlign: 'left' }}>Stato</th>
                <th style={{ padding: '0.8rem', textAlign: 'right' }}>Azioni</th>
              </tr>
            </thead>
            <tbody>
              {contrattiFiltrati.map(c => (
                <tr key={c.numero} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '0.8rem', fontFamily: 'monospace', fontWeight: 'bold' }}>{c.numero}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.88rem' }}>{c.data}</td>
                  <td style={{ padding: '0.8rem', fontWeight: '500' }}>{c.cliente_nome}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem', color: '#555' }}>{c.data_consegna || '-'}</td>
                  <td style={{ padding: '0.8rem', textAlign: 'right', fontWeight: 'bold' }}>Euro {parseFloat(c.totale || 0).toFixed(2)}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.stato}</td>
                  <td style={{ padding: '0.8rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button onClick={() => handleVedi(c)} style={buttonSmallStyle}>Vedi</button>
                    <button onClick={() => handleModifica(c)} style={buttonSmallStyle}>Modifica</button>
                    <button onClick={() => handleStampaPDF(c)} style={buttonSmallStyle}>PDF</button>
                    <button onClick={() => handleInviaWhatsApp(preparaFormDaContratto(c))} style={buttonSmallStyle}>WhatsApp</button>
                    <button onClick={() => handleElimina(c.numero)} style={buttonSmallDangerStyle}>Elimina</button>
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
