import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Quotes() {
  const [preventivi, setPreventivi] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [modalita, setModalita] = useState('lista');
  const [numeroCorrente, setNumeroCorrente] = useState(null);
  const [ricerca, setRicerca] = useState('');
  const [numeroWhatsAppExtra, setNumeroWhatsAppExtra] = useState('');
  const [messaggio, setMessaggio] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const oggiISO = new Date().toISOString().split('T')[0];

  const formVuoto = {
    numero: '',
    data: oggiISO,
    cliente_id: '',
    cliente_nome: '',
    cliente_telefono: '',
    cliente_indirizzo: '',
    stato: 'Bozza',
    voci: [],
    sconto: '0',
    acconto: '0',
    data_acconto: '',
    note: '',
    validita_giorni: '30'
  };

  const [form, setForm] = useState(formVuoto);

  useEffect(() => {
    caricaTutto();
  }, []);

  const caricaTutto = () => {
    Promise.all([
      fetch(`${API_URL}/api/preventivi?t=${Date.now()}`, { cache: 'no-store' }).then(r => r.json()),
      fetch(`${API_URL}/api/clienti?t=${Date.now()}`, { cache: 'no-store' }).then(r => r.json()),
      fetch(`${API_URL}/api/prodotti?t=${Date.now()}`, { cache: 'no-store' }).then(r => r.json()),
      fetch(`${API_URL}/api/negozio?t=${Date.now()}`, { cache: 'no-store' }).then(r => r.json())
    ])
      .then(([prev, cli, prod, neg]) => {
        setPreventivi(Array.isArray(prev) ? prev : []);
        setClienti(Array.isArray(cli) ? cli : []);
        setProdotti(Array.isArray(prod) ? prod : []);
        setNegozio(neg || {});
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore caricamento: ' + err.message);
        setLoading(false);
      });
  };

  const parseVoci = (raw) => {
    if (Array.isArray(raw)) return raw;
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const calcolaSubtotale = (voci) => {
    return parseVoci(voci).reduce((acc, v) => {
      const q = parseFloat(v.quantita) || 0;
      const p = parseFloat(v.prezzo_unitario) || 0;
      return acc + q * p;
    }, 0);
  };

  const calcolaTotale = (dati) => {
    const sub = calcolaSubtotale(dati.voci);
    const sconto = parseFloat(dati.sconto) || 0;
    return Math.max(0, sub - sconto);
  };

  const calcolaSaldo = (dati) => {
    const tot = calcolaTotale(dati);
    const acc = parseFloat(dati.acconto) || 0;
    return Math.max(0, tot - acc);
  };

  const formatEuro = (num) => {
    return (parseFloat(num) || 0).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const generaNumero = () => {
    const anno = new Date().getFullYear();
    const prog = (preventivi.length + 1).toString().padStart(3, '0');
    return `PREV-${anno}-${prog}`;
  };

  const handleNuovo = () => {
    setForm({
      ...formVuoto,
      numero: generaNumero(),
      data: oggiISO,
      voci: [{ codice: '', descrizione: '', tessuto: '', colore: '', misure: '', quantita: 1, prezzo_unitario: 0 }]
    });
    setNumeroCorrente(null);
    setNumeroWhatsAppExtra('');
    setModalita('form');
    setMessaggio('');
  };

  const normalizzaPreventivo = (p) => {
    const cli = clienti.find(c => String(c.id) === String(p.cliente_id));
    const indirizzoFallback = cli
      ? [cli.indirizzo, cli.cap, cli.citta, cli.provincia ? `(${cli.provincia})` : ''].filter(Boolean).join(' ')
      : '';
    return {
      numero: p.numero,
      data: p.data || oggiISO,
      cliente_id: p.cliente_id || '',
      cliente_nome: p.cliente_nome || (cli ? (cli.ragione_sociale || `${cli.nome || ''} ${cli.cognome || ''}`.trim()) : ''),
      cliente_telefono: p.cliente_telefono || (cli ? cli.telefono || '' : ''),
      cliente_indirizzo: p.cliente_indirizzo || indirizzoFallback,
      stato: p.stato || 'Bozza',
      voci: parseVoci(p.voci),
      sconto: p.sconto !== undefined && p.sconto !== null ? String(p.sconto) : '0',
      acconto: p.acconto !== undefined && p.acconto !== null ? String(p.acconto) : '0',
      data_acconto: p.data_acconto || '',
      note: p.note || '',
      validita_giorni: p.validita_giorni ? String(p.validita_giorni) : '30'
    };
  };

  const handleVedi = (p) => {
    const norm = normalizzaPreventivo(p);
    setForm(norm);
    setNumeroCorrente(p.numero);
    setNumeroWhatsAppExtra(norm.cliente_telefono || '');
    setModalita('vista');
    setMessaggio('');
  };

  const handleModifica = (p) => {
    const norm = normalizzaPreventivo(p);
    setForm(norm);
    setNumeroCorrente(p.numero);
    setNumeroWhatsAppExtra(norm.cliente_telefono || '');
    setModalita('form');
    setMessaggio('');
  };

  const handleSelezionaCliente = (e) => {
    const idSel = e.target.value;
    const cli = clienti.find(c => String(c.id) === String(idSel));
    if (cli) {
      const nomeCompleto = cli.ragione_sociale || `${cli.nome || ''} ${cli.cognome || ''}`.trim();
      const indCompleto = [cli.indirizzo, cli.cap, cli.citta, cli.provincia ? `(${cli.provincia})` : ''].filter(Boolean).join(' ');
      setForm({
        ...form,
        cliente_id: cli.id,
        cliente_nome: nomeCompleto,
        cliente_telefono: cli.telefono || '',
        cliente_indirizzo: indCompleto
      });
      setNumeroWhatsAppExtra(cli.telefono || '');
    } else {
      setForm({ ...form, cliente_id: idSel });
    }
  };

  const handleAggiungiVoce = () => {
    setForm({
      ...form,
      voci: [...form.voci, { codice: '', descrizione: '', tessuto: '', colore: '', misure: '', quantita: 1, prezzo_unitario: 0 }]
    });
  };

  const handleRimuoviVoce = (idx) => {
    const nuove = form.voci.filter((_, i) => i !== idx);
    setForm({ ...form, voci: nuove });
  };

  const handleVoceChange = (idx, campo, valore) => {
    const nuove = [...form.voci];
    if (campo === 'codice_prodotto') {
      const prod = prodotti.find(pr => pr.id === valore);
      if (prod) {
        nuove[idx] = {
          ...nuove[idx],
          codice: prod.id,
          descrizione: prod.nome + (prod.descrizione ? ` - ${prod.descrizione}` : ''),
          tessuto: prod.tessuti || '',
          colore: prod.colori || '',
          misure: prod.misure || '',
          prezzo_unitario: parseFloat(String(prod.prezzo || '0').replace(',', '.')) || 0
        };
      } else {
        nuove[idx] = { ...nuove[idx], codice: valore };
      }
    } else {
      nuove[idx] = { ...nuove[idx], [campo]: valore };
    }
    setForm({ ...form, voci: nuove });
  };

  const handleSalva = (apriStampaDopo = false) => {
    if (!form.numero.trim()) {
      setMessaggio('Inserire il numero preventivo');
      return;
    }
    setSaving(true);
    const method = numeroCorrente ? 'PUT' : 'POST';
    const url = numeroCorrente
      ? `${API_URL}/api/preventivi/${encodeURIComponent(numeroCorrente)}`
      : `${API_URL}/api/preventivi`;

    const totaleCalcolato = calcolaTotale(form);
    const saldoCalcolato = calcolaSaldo(form);

    const payload = {
      numero: form.numero.trim(),
      data: form.data,
      cliente_id: form.cliente_id,
      cliente_nome: form.cliente_nome,
      cliente_telefono: form.cliente_telefono,
      cliente_indirizzo: form.cliente_indirizzo,
      stato: form.stato,
      voci: JSON.stringify(form.voci),
      sconto: parseFloat(form.sconto) || 0,
      totale: totaleCalcolato,
      acconto: parseFloat(form.acconto) || 0,
      data_acconto: form.data_acconto,
      saldo: saldoCalcolato,
      note: form.note,
      validita_giorni: parseInt(form.validita_giorni, 10) || 30
    };

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(r => r.json())
      .then(res => {
        setSaving(false);
        if (res.ok || res.numero || res.id) {
          setNumeroCorrente(form.numero.trim());
          caricaTutto();
          setMessaggio('Preventivo salvato correttamente');
          if (apriStampaDopo) {
            stampaPDF(form);
          } else {
            setTimeout(() => setMessaggio(''), 2500);
          }
        } else {
          setMessaggio('Errore salvataggio: ' + (res.error || 'risposta non valida'));
        }
      })
      .catch(err => {
        setSaving(false);
        setMessaggio('Errore di rete: ' + err.message);
      });
  };

  const handleElimina = (num) => {
    if (!window.confirm(`Eliminare definitivamente il preventivo ${num}?`)) return;
    fetch(`${API_URL}/api/preventivi/${encodeURIComponent(num)}`, { method: 'DELETE' })
      .then(r => r.json())
      .then(() => {
        setPreventivi(preventivi.filter(p => p.numero !== num));
        setModalita('lista');
        setMessaggio('Preventivo eliminato');
        setTimeout(() => setMessaggio(''), 2000);
      })
      .catch(err => setMessaggio('Errore eliminazione: ' + err.message));
  };

  const handleConvertiInContratto = (datiPrev) => {
    const norm = normalizzaPreventivo(datiPrev);
    if (!window.confirm(`Convertire il preventivo ${norm.numero} in un nuovo Contratto?`)) return;
    const anno = new Date().getFullYear();
    const numContratto = `CONT-${anno}-${Date.now().toString().slice(-4)}`;
    const payloadContratto = {
      numero: numContratto,
      data: oggiISO,
      preventivo_origine: norm.numero,
      cliente_id: norm.cliente_id,
      cliente_nome: norm.cliente_nome,
      cliente_telefono: norm.cliente_telefono,
      indirizzo_consegna: norm.cliente_indirizzo,
      citta_consegna: '',
      stato: 'In lavorazione',
      voci: JSON.stringify(norm.voci),
      sconto: parseFloat(norm.sconto) || 0,
      totale: calcolaTotale(norm),
      acconto: parseFloat(norm.acconto) || 0,
      data_acconto: norm.data_acconto || '',
      saldo: calcolaSaldo(norm),
      data_consegna_prevista: '',
      note: norm.note || ''
    };

    fetch(`${API_URL}/api/contratti`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadContratto)
    })
      .then(r => r.json())
      .then(res => {
        if (res.ok || res.numero || res.id) {
          setMessaggio(`Contratto ${numContratto} creato con successo! Lo trovi nella sezione Contratti.`);
        } else {
          setMessaggio('Errore creazione contratto: ' + (res.error || ''));
        }
      })
      .catch(err => setMessaggio('Errore: ' + err.message));
  };

  const apriMaps = (indirizzo) => {
    if (!indirizzo || !indirizzo.trim()) {
      alert('Inserisci prima un indirizzo.');
      return;
    }
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(indirizzo)}`, '_blank');
  };

  const inviaWhatsApp = (datiRaw, telefonoOverride = '') => {
    const d = normalizzaPreventivo(datiRaw);
    const tel = (telefonoOverride || d.cliente_telefono || '').replace(/[^0-9+]/g, '');
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const righeVoci = d.voci
      .map((v, i) => `${i + 1}. ${v.descrizione || v.codice} (Qtà: ${v.quantita}) - € ${formatEuro((parseFloat(v.quantita) || 0) * (parseFloat(v.prezzo_unitario) || 0))}`)
      .join('\n');

    let testo = `*${nomeNegozio}*\nPreventivo N. *${d.numero}* del ${d.data}\n`;
    if (d.cliente_nome) testo += `Cliente: ${d.cliente_nome}\n`;
    testo += `\n*Dettaglio articoli:*\n${righeVoci || 'Nessuna voce'}\n`;
    if (parseFloat(d.sconto) > 0) testo += `\nSconto applicato: € ${formatEuro(d.sconto)}`;
    testo += `\n*Totale Preventivo: € ${formatEuro(calcolaTotale(d))}*`;
    if (parseFloat(d.acconto) > 0) {
      testo += `\nAcconto versato${d.data_acconto ? ` (${d.data_acconto})` : ''}: € ${formatEuro(d.acconto)}`;
      testo += `\n*Saldo Rimanente: € ${formatEuro(calcolaSaldo(d))}*`;
    }
    if (d.note) testo += `\n\nNote: ${d.note}`;
    testo += `\n\nRestiamo a completa disposizione.`;

    const baseWa = tel ? `https://wa.me/${tel.replace(/^\+/, '')}` : 'https://wa.me/';
    window.open(`${baseWa}?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const stampaPDF = (datiRaw) => {
    const d = normalizzaPreventivo(datiRaw);
    const subtotale = calcolaSubtotale(d.voci);
    const totale = calcolaTotale(d);
    const saldo = calcolaSaldo(d);
    const nomeAzienda = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const indirizzoAzienda = negozio.indirizzo || 'Canicattì (AG)';
    const telAzienda = negozio.telefono || '';
    const pivaAzienda = negozio.piva || '';
    const ibanAzienda = negozio.iban || '';
    const logoUrl = negozio.logo_url || '';

    const righeHtml = d.voci.map((v, idx) => {
      const imp = (parseFloat(v.quantita) || 0) * (parseFloat(v.prezzo_unitario) || 0);
      return `
        <tr>
          <td style="padding:8px; border-bottom:1px solid #ddd;">${idx + 1}</td>
          <td style="padding:8px; border-bottom:1px solid #ddd;">
            <strong>${v.descrizione || v.codice || '-'}</strong>
            ${v.tessuto || v.colore || v.misure ? `<div style="font-size:11px; color:#555; margin-top:3px;">${[v.tessuto ? `Tessuto: ${v.tessuto}` : '', v.colore ? `Colore: ${v.colore}` : '', v.misure ? `Misure: ${v.misure}` : ''].filter(Boolean).join(' | ')}</div>` : ''}
          </td>
          <td style="padding:8px; border-bottom:1px solid #ddd; text-align:center;">${v.quantita || 1}</td>
          <td style="padding:8px; border-bottom:1px solid #ddd; text-align:right;">€ ${formatEuro(v.prezzo_unitario)}</td>
          <td style="padding:8px; border-bottom:1px solid #ddd; text-align:right;">€ ${formatEuro(imp)}</td>
        </tr>
      `;
    }).join('');

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Preventivo ${d.numero}</title>
        <style>
          body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #111; margin: 30px; font-size: 13px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 15px; margin-bottom: 20px; }
          .title { font-family: Georgia, serif; font-size: 22px; margin: 0 0 5px 0; }
          .box { background: #f8f8f8; border: 1px solid #e0e0e0; padding: 12px; border-radius: 4px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th { background: #111; color: #fff; text-align: left; padding: 8px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; }
          .totals { width: 320px; margin-left: auto; border-top: 2px solid #111; padding-top: 10px; }
          .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
          .grand-total { font-size: 16px; font-weight: bold; border-top: 1px solid #ccc; margin-top: 6px; padding-top: 8px !important; }
          @media print { .no-print { display: none; } body { margin: 15px; } }
        </style>
      </head>
      <body>
        <div class="no-print" style="background:#111; color:#fff; padding:10px 15px; margin-bottom:20px; display:flex; justify-content:space-between; align-items:center;">
          <span>Anteprima PDF — Usa "Salva come PDF" o stampa direttamente</span>
          <button onclick="window.print()" style="background:#fff; color:#111; border:none; padding:6px 14px; font-weight:bold; cursor:pointer;">STAMPA / SALVA PDF</button>
        </div>
        <div class="header">
          <div>
            ${logoUrl ? `<img src="${logoUrl}" alt="Logo" style="max-height:60px; margin-bottom:8px; display:block;" />` : ''}
            <h1 class="title">${nomeAzienda}</h1>
            <div style="color:#444; font-size:12px;">
              ${indirizzoAzienda}${telAzienda ? ` — Tel: ${telAzienda}` : ''}<br/>
              ${pivaAzienda ? `P.IVA: ${pivaAzienda}` : ''} ${ibanAzienda ? `— IBAN: ${ibanAzienda}` : ''}
            </div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:18px; font-weight:bold; font-family:Georgia, serif;">PREVENTIVO</div>
            <div>Numero: <strong>${d.numero}</strong></div>
            <div>Data: ${d.data}</div>
            <div>Stato: ${d.stato}</div>
            <div>Validità: ${d.validita_giorni} giorni</div>
          </div>
        </div>

        <div class="box">
          <div style="font-size:11px; text-transform:uppercase; color:#666; margin-bottom:4px;">Spett.le Cliente</div>
          <div style="font-size:15px; font-weight:bold;">${d.cliente_nome || 'Cliente non specificato'}</div>
          ${d.cliente_indirizzo ? `<div>Indirizzo: ${d.cliente_indirizzo}</div>` : ''}
          ${d.cliente_telefono ? `<div>Telefono: ${d.cliente_telefono}</div>` : ''}
        </div>

        <table>
          <thead>
            <tr>
              <th style="width:35px;">#</th>
              <th>Descrizione Modello / Finiture</th>
              <th style="width:60px; text-align:center;">Qtà</th>
              <th style="width:100px; text-align:right;">Prezzo Unit.</th>
              <th style="width:100px; text-align:right;">Importo</th>
            </tr>
          </thead>
          <tbody>
            ${righeHtml}
          </tbody>
        </table>

        <div class="totals">
          <div><span>Subtotale:</span><span>€ ${formatEuro(subtotale)}</span></div>
          ${parseFloat(d.sconto) > 0 ? `<div><span>Sconto:</span><span>- € ${formatEuro(d.sconto)}</span></div>` : ''}
          <div class="grand-total"><span>TOTALE:</span><span>€ ${formatEuro(totale)}</span></div>
          ${parseFloat(d.acconto) > 0 ? `
            <div><span>Acconto versato${d.data_acconto ? ` (${d.data_acconto})` : ''}:</span><span>€ ${formatEuro(d.acconto)}</span></div>
            <div style="font-weight:bold;"><span>SALDO RIMANENTE:</span><span>€ ${formatEuro(saldo)}</span></div>
          ` : ''}
        </div>

        ${d.note ? `<div class="box" style="margin-top:25px;"><strong>Note e condizioni:</strong><br/><div style="white-space:pre-wrap; margin-top:4px;">${d.note}</div></div>` : ''}

        <div style="margin-top:45px; display:flex; justify-content:space-between; font-size:12px;">
          <div style="width:45%; border-top:1px solid #999; padding-top:6px; text-align:center;">Firma ${nomeAzienda}</div>
          <div style="width:45%; border-top:1px solid #999; padding-top:6px; text-align:center;">Firma Cliente per accettazione</div>
        </div>
        <script>window.onload = function() { setTimeout(function(){ window.print(); }, 350); };</script>
      </body>
      </html>
    `;

    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
    } else {
      alert('Consenti i popup nel browser per aprire la stampa PDF.');
    }
  };

  const preventiviFiltrati = preventivi.filter(p => {
    if (!ricerca.trim()) return true;
    const q = ricerca.toLowerCase();
    return (
      (p.numero || '').toLowerCase().includes(q) ||
      (p.cliente_nome || '').toLowerCase().includes(q) ||
      (p.stato || '').toLowerCase().includes(q)
    );
  });

  const inputStyle = {
    width: '100%',
    padding: '0.65rem',
    border: '1px solid #d8d8d8',
    borderRadius: '4px',
    fontSize: '0.9rem',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    background: '#fff'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.72rem',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    color: '#555',
    marginBottom: '0.35rem',
    fontWeight: '600'
  };

  const btnPrimary = {
    padding: '0.65rem 1.2rem',
    background: '#111',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginRight: '0.4rem',
    marginBottom: '0.4rem'
  };

  const btnSecondary = {
    ...btnPrimary,
    background: '#fff',
    color: '#111',
    border: '1px solid #111'
  };

  const btnDanger = {
    ...btnPrimary,
    background: '#fff',
    color: '#c62828',
    border: '1px solid #c62828'
  };

  const btnSmall = {
    padding: '0.35rem 0.65rem',
    background: '#fff',
    color: '#111',
    border: '1px solid #111',
    borderRadius: '3px',
    cursor: 'pointer',
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginRight: '0.3rem',
    marginBottom: '0.2rem'
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento preventivi...</div>;
  }

  // VISTA DETTAGLIO (sempre modificabile, stampabile PDF e inviabile WhatsApp)
  if (modalita === 'vista') {
    const subtotale = calcolaSubtotale(form.voci);
    const totale = calcolaTotale(form);
    const saldo = calcolaSaldo(form);

    return (
      <div style={{ maxWidth: '960px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', margin: '0 0 0.3rem 0' }}>Preventivo {form.numero}</h2>
            <p style={{ color: '#666', fontSize: '0.9rem', margin: 0 }}>Data: <strong>{form.data}</strong> — Stato: <strong>{form.stato}</strong></p>
          </div>
          <div>
            <button onClick={() => setModalita('form')} style={btnPrimary}>Modifica Preventivo</button>
            <button onClick={() => stampaPDF(form)} style={btnSecondary}>Stampa / Salva PDF</button>
            <button onClick={() => setModalita('lista')} style={btnSecondary}>Torna all'elenco</button>
          </div>
        </div>

        {messaggio && (
          <div style={{ padding: '0.8rem 1rem', background: '#f0f0f0', borderLeft: '4px solid #111', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            {messaggio}
          </div>
        )}

        <div style={{ background: '#f9f9f9', border: '1px solid #e0e0e0', padding: '1.2rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#666', marginBottom: '0.4rem' }}>Dati Cliente</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '0.3rem' }}>{form.cliente_nome || '-'}</div>
          <div style={{ fontSize: '0.9rem', color: '#333' }}>Telefono: {form.cliente_telefono || '-'}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
            <span style={{ fontSize: '0.9rem', color: '#333' }}>Indirizzo: {form.cliente_indirizzo || '-'}</span>
            {form.cliente_indirizzo && (
              <button onClick={() => apriMaps(form.cliente_indirizzo)} style={btnSmall}>Apri Google Maps</button>
            )}
          </div>
        </div>

        <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: '#111', color: '#fff', textAlign: 'left' }}>
                <th style={{ padding: '0.7rem' }}>Articolo / Descrizione</th>
                <th style={{ padding: '0.7rem' }}>Finiture / Misure</th>
                <th style={{ padding: '0.7rem', textAlign: 'center' }}>Qtà</th>
                <th style={{ padding: '0.7rem', textAlign: 'right' }}>Prezzo Unit.</th>
                <th style={{ padding: '0.7rem', textAlign: 'right' }}>Totale</th>
              </tr>
            </thead>
            <tbody>
              {form.voci.map((v, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #e5e5e5' }}>
                  <td style={{ padding: '0.7rem' }}><strong>{v.descrizione || v.codice}</strong></td>
                  <td style={{ padding: '0.7rem', color: '#555', fontSize: '0.85rem' }}>
                    {[v.tessuto, v.colore, v.misure].filter(Boolean).join(' — ') || '-'}
                  </td>
                  <td style={{ padding: '0.7rem', textAlign: 'center' }}>{v.quantita}</td>
                  <td style={{ padding: '0.7rem', textAlign: 'right' }}>€ {formatEuro(v.prezzo_unitario)}</td>
                  <td style={{ padding: '0.7rem', textAlign: 'right' }}><strong>€ {formatEuro((parseFloat(v.quantita) || 0) * (parseFloat(v.prezzo_unitario) || 0))}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ maxWidth: '380px', marginLeft: 'auto', background: '#f8f8f8', border: '1px solid #ddd', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span>Subtotale:</span>
            <span>€ {formatEuro(subtotale)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span>Sconto:</span>
            <span>- € {formatEuro(form.sconto)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 'bold', borderTop: '1px solid #bbb', paddingTop: '0.5rem', marginBottom: '0.5rem' }}>
            <span>Totale Preventivo:</span>
            <span>€ {formatEuro(totale)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', color: '#2e7d32' }}>
            <span>Acconto versato {form.data_acconto ? `(${form.data_acconto})` : ''}:</span>
            <span>€ {formatEuro(form.acconto)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', borderTop: '1px dashed #bbb', paddingTop: '0.4rem' }}>
            <span>Saldo Rimanente:</span>
            <span>€ {formatEuro(saldo)}</span>
          </div>
        </div>

        {form.note && (
          <div style={{ background: '#fafafa', border: '1px solid #e0e0e0', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
            <div style={labelStyle}>Note</div>
            <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>{form.note}</div>
          </div>
        )}

        <div style={{ background: '#f4f4f4', border: '1px solid #111', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
          <div style={labelStyle}>Invio rapido su WhatsApp (al cliente o a qualsiasi numero)</div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              value={numeroWhatsAppExtra}
              onChange={(e) => setNumeroWhatsAppExtra(e.target.value)}
              placeholder="Numero cellulare (es. 393291389172)"
              style={{ ...inputStyle, maxWidth: '280px' }}
            />
            <button onClick={() => inviaWhatsApp(form, numeroWhatsAppExtra)} style={btnPrimary}>
              Invia Preventivo su WhatsApp
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderTop: '1px solid #eee', paddingTop: '1.2rem' }}>
          <button onClick={() => setModalita('form')} style={btnPrimary}>Modifica</button>
          <button onClick={() => stampaPDF(form)} style={btnSecondary}>Stampa / Salva PDF</button>
          <button onClick={() => handleConvertiInContratto(form)} style={btnSecondary}>Converti in Contratto</button>
          <button onClick={() => handleElimina(form.numero)} style={btnDanger}>Elimina</button>
        </div>
      </div>
    );
  }

  // FORM NUOVO / MODIFICA (sempre accessibile in qualsiasi stato)
  if (modalita === 'form') {
    const subtotale = calcolaSubtotale(form.voci);
    const totale = calcolaTotale(form);
    const saldo = calcolaSaldo(form);

    return (
      <div style={{ maxWidth: '980px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', margin: '0 0 0.3rem 0' }}>
              {numeroCorrente ? `Modifica Preventivo ${form.numero}` : 'Nuovo Preventivo'}
            </h2>
            <p style={{ color: '#666', fontSize: '0.88rem', margin: 0 }}>Modificabile in qualsiasi momento, pronto per stampa PDF o invio WhatsApp.</p>
          </div>
          <div>
            <button onClick={() => stampaPDF(form)} style={btnSecondary}>Stampa / Salva PDF</button>
            <button onClick={() => setModalita('lista')} style={btnSecondary}>Torna all'elenco</button>
          </div>
        </div>

        {messaggio && (
          <div style={{ padding: '0.8rem 1rem', background: '#f0f0f0', borderLeft: '4px solid #111', marginBottom: '1.2rem', fontSize: '0.9rem' }}>
            {messaggio}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Numero Preventivo *</label>
            <input type="text" value={form.numero} onChange={e => setForm({ ...form, numero: e.target.value })} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Data</label>
            <input type="date" value={form.data} onChange={e => setForm({ ...form, data: e.target.value })} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Stato</label>
            <select value={form.stato} onChange={e => setForm({ ...form, stato: e.target.value })} style={inputStyle}>
              <option value="Bozza">Bozza</option>
              <option value="Inviato">Inviato</option>
              <option value="Accettato">Accettato</option>
              <option value="Rifiutato">Rifiutato</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Validità (giorni)</label>
            <input type="number" value={form.validita_giorni} onChange={e => setForm({ ...form, validita_giorni: e.target.value })} style={inputStyle} />
          </div>
        </div>

        <div style={{ background: '#f9f9f9', border: '1px solid #e0e0e0', padding: '1.2rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>Seleziona Cliente da Anagrafica</label>
              <select value={form.cliente_id} onChange={handleSelezionaCliente} style={inputStyle}>
                <option value="">-- Seleziona cliente o scrivi sotto --</option>
                {clienti.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.ragione_sociale || `${c.nome || ''} ${c.cognome || ''}`.trim()} {c.citta ? `(${c.citta})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Nome Cliente / Ragione Sociale</label>
              <input type="text" value={form.cliente_nome} onChange={e => setForm({ ...form, cliente_nome: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Telefono Cliente</label>
              <input type="text" value={form.cliente_telefono} onChange={e => setForm({ ...form, cliente_telefono: e.target.value })} style={inputStyle} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Indirizzo Cliente</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  value={form.cliente_indirizzo}
                  onChange={e => setForm({ ...form, cliente_indirizzo: e.target.value })}
                  placeholder="Via, Civico, CAP, Città"
                  style={inputStyle}
                />
                <button type="button" onClick={() => apriMaps(form.cliente_indirizzo)} style={{ ...btnSecondary, marginBottom: 0, whiteSpace: 'nowrap' }}>
                  Maps
                </button>
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
            <label style={{ ...labelStyle, marginBottom: 0 }}>Voci del Preventivo</label>
            <button type="button" onClick={handleAggiungiVoce} style={btnSmall}>+ Aggiungi Voce</button>
          </div>

          {form.voci.map((v, idx) => (
            <div key={idx} style={{ border: '1px solid #e0e0e0', padding: '1rem', borderRadius: '4px', marginBottom: '0.8rem', background: '#fff' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.8rem', marginBottom: '0.8rem' }}>
                <div>
                  <label style={labelStyle}>Richiama da Catalogo</label>
                  <select value={v.codice} onChange={e => handleVoceChange(idx, 'codice_prodotto', e.target.value)} style={inputStyle}>
                    <option value="">-- Personalizzato --</option>
                    {prodotti.map(pr => (
                      <option key={pr.id} value={pr.id}>{pr.id} - {pr.nome}</option>
                    ))}
                  </select>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={labelStyle}>Descrizione Modello</label>
                  <input type="text" value={v.descrizione} onChange={e => handleVoceChange(idx, 'descrizione', e.target.value)} style={inputStyle} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.8rem', alignItems: 'end' }}>
                <div>
                  <label style={labelStyle}>Tessuto</label>
                  <input type="text" value={v.tessuto} onChange={e => handleVoceChange(idx, 'tessuto', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Colore</label>
                  <input type="text" value={v.colore} onChange={e => handleVoceChange(idx, 'colore', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Misure</label>
                  <input type="text" value={v.misure} onChange={e => handleVoceChange(idx, 'misure', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Quantità</label>
                  <input type="number" min="1" value={v.quantita} onChange={e => handleVoceChange(idx, 'quantita', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Prezzo Unit. (€)</label>
                  <input type="number" step="0.01" value={v.prezzo_unitario} onChange={e => handleVoceChange(idx, 'prezzo_unitario', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <button type="button" onClick={() => handleRimuoviVoce(idx)} style={{ ...btnDanger, width: '100%', marginBottom: 0 }}>
                    Rimuovi
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Note e Condizioni di Fornitura</label>
            <textarea rows="5" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} style={inputStyle} />
          </div>

          <div style={{ background: '#f8f8f8', border: '1px solid #ddd', padding: '1rem', borderRadius: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
              <span>Subtotale articoli:</span>
              <strong>€ {formatEuro(subtotale)}</strong>
            </div>
            <div style={{ marginBottom: '0.6rem' }}>
              <label style={labelStyle}>Sconto (€)</label>
              <input type="number" step="0.01" value={form.sconto} onChange={e => setForm({ ...form, sconto: e.target.value })} style={inputStyle} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 'bold', borderTop: '1px solid #bbb', paddingTop: '0.6rem', marginBottom: '0.8rem' }}>
              <span>TOTALE PREVENTIVO:</span>
              <span>€ {formatEuro(totale)}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '0.6rem' }}>
              <div>
                <label style={labelStyle}>Acconto Versato (€)</label>
                <input type="number" step="0.01" value={form.acconto} onChange={e => setForm({ ...form, acconto: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Data Acconto</label>
                <input type="date" value={form.data_acconto} onChange={e => setForm({ ...form, data_acconto: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', borderTop: '1px dashed #999', paddingTop: '0.5rem' }}>
              <span>SALDO RIMANENTE:</span>
              <span>€ {formatEuro(saldo)}</span>
            </div>
          </div>
        </div>

        <div style={{ background: '#f4f4f4', border: '1px solid #ccc', padding: '0.9rem', borderRadius: '4px', marginBottom: '1.5rem' }}>
          <div style={labelStyle}>Invia subito su WhatsApp</div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              value={numeroWhatsAppExtra}
              onChange={(e) => setNumeroWhatsAppExtra(e.target.value)}
              placeholder="Numero cellulare destinatario"
              style={{ ...inputStyle, maxWidth: '260px' }}
            />
            <button type="button" onClick={() => inviaWhatsApp(form, numeroWhatsAppExtra)} style={{ ...btnSecondary, marginBottom: 0 }}>
              Invia WhatsApp
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderTop: '1px solid #eee', paddingTop: '1.2rem' }}>
          <button type="button" onClick={() => handleSalva(false)} disabled={saving} style={btnPrimary}>
            {saving ? 'Salvataggio...' : 'Salva Preventivo'}
          </button>
          <button type="button" onClick={() => handleSalva(true)} disabled={saving} style={btnSecondary}>
            Salva e Stampa PDF
          </button>
          <button type="button" onClick={() => stampaPDF(form)} style={btnSecondary}>
            Solo Stampa / PDF
          </button>
          {numeroCorrente && (
            <button type="button" onClick={() => handleConvertiInContratto(form)} style={btnSecondary}>
              Converti in Contratto
            </button>
          )}
        </div>
      </div>
    );
  }

  // LISTA ARCHIVIO PREVENTIVI
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', margin: '0 0 0.3rem 0' }}>Preventivi</h2>
          <p style={{ color: '#666', fontSize: '0.9rem', margin: 0 }}>Tutti i preventivi restano sempre modificabili, stampabili in PDF e inviabili su WhatsApp.</p>
        </div>
        <button onClick={handleNuovo} style={btnPrimary}>+ Nuovo Preventivo</button>
      </div>

      {messaggio && (
        <div style={{ padding: '0.8rem 1rem', background: '#f0f0f0', borderLeft: '4px solid #111', marginBottom: '1.2rem', fontSize: '0.9rem' }}>
          {messaggio}
        </div>
      )}

      <div style={{ marginBottom: '1.2rem' }}>
        <input
          type="text"
          value={ricerca}
          onChange={e => setRicerca(e.target.value)}
          placeholder="Cerca per numero preventivo, cliente o stato..."
          style={{ ...inputStyle, maxWidth: '400px' }}
        />
      </div>

      {preventiviFiltrati.length === 0 ? (
        <div style={{ padding: '2.5rem', textAlign: 'center', border: '1px dashed #ccc', color: '#666' }}>
          Nessun preventivo presente. Clicca su "+ Nuovo Preventivo" per iniziare.
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #111', textAlign: 'left' }}>
                <th style={{ padding: '0.75rem' }}>Numero</th>
                <th style={{ padding: '0.75rem' }}>Data</th>
                <th style={{ padding: '0.75rem' }}>Cliente</th>
                <th style={{ padding: '0.75rem' }}>Stato</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Totale</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Acconto / Saldo</th>
                <th style={{ padding: '0.75rem' }}>Azioni</th>
              </tr>
            </thead>
            <tbody>
              {preventiviFiltrati.map(p => {
                const tot = calcolaTotale(p);
                const sal = calcolaSaldo(p);
                return (
                  <tr key={p.numero} style={{ borderBottom: '1px solid #e5e5e5' }}>
                    <td style={{ padding: '0.75rem', fontFamily: 'monospace', fontWeight: 'bold' }}>{p.numero}</td>
                    <td style={{ padding: '0.75rem' }}>{p.data}</td>
                    <td style={{ padding: '0.75rem' }}>{p.cliente_nome || '-'}</td>
                    <td style={{ padding: '0.75rem' }}>{p.stato}</td>
                    <td style={{ padding: '0.75rem', textAlign: 'right' }}><strong>€ {formatEuro(tot)}</strong></td>
                    <td style={{ padding: '0.75rem', textAlign: 'right', fontSize: '0.82rem' }}>
                      Acc: € {formatEuro(p.acconto)}<br />
                      Sal: € {formatEuro(sal)}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <button onClick={() => handleVedi(p)} style={btnSmall}>Vedi</button>
                      <button onClick={() => handleModifica(p)} style={btnSmall}>Modifica</button>
                      <button onClick={() => stampaPDF(p)} style={btnSmall}>PDF</button>
                      <button onClick={() => inviaWhatsApp(p)} style={btnSmall}>WhatsApp</button>
                      <button onClick={() => handleConvertiInContratto(p)} style={btnSmall}>Contratto</button>
                      <button onClick={() => handleElimina(p.numero)} style={{ ...btnSmall, color: '#c62828', borderColor: '#c62828' }}>Elimina</button>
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

export default Quotes;
