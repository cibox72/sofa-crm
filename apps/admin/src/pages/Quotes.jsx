import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Quotes() {
  const [preventivi, setPreventivi] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [modalita, setModalita] = useState('lista');
  const [vista, setVista] = useState('attivi');
  const [preventivoCorrente, setPreventivoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ricercaArchivio, setRicercaArchivio] = useState('');
  const [filtroAnno, setFiltroAnno] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('sofa_token');
    const headers = { 'Authorization': 'Basic ' + token };

    Promise.all([
      fetch(`${API_URL}/api/admin/quotes`, { headers }).then(r => r.json()),
      fetch(`${API_URL}/api/admin/customers`, { headers }).then(r => r.json()),
      fetch(`${API_URL}/api/admin/products`, { headers }).then(r => r.json()),
      fetch(`${API_URL}/api/admin/company`, { headers }).then(r => r.json())
    ]).then(([quotes, customers, products, company]) => {
      setPreventivi(quotes || []);
      setClienti(customers || []);
      setProdotti(products || []);
      setNegozio(company || {});
      setLoading(false);
    }).catch(err => {
      setMessaggio('Errore nel caricamento: ' + err.message);
      setLoading(false);
    });
  }, []);

  const formVuoto = {
    id: '',
    quote_number: '',
    created_at: new Date().toISOString().split('T')[0],
    customer_id: '',
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    product_id: '',
    product_sku: '',
    product_name: '',
    product_description: '',
    measures: '',
    fabric: '',
    color: '',
    accessories: '',
    price: '',
    delivery_address: '',
    internal_notes: '',
    status: 'draft'
  };

  const [form, setForm] = useState(formVuoto);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const handleSelezionaCliente = (e) => {
    const id = e.target.value;
    const cliente = clienti.find(c => c.id === parseInt(id));
    if (cliente) {
      setForm({
        ...form,
        customer_id: id,
        customer_name: (cliente.name || '') + ' ' + (cliente.surname || ''),
        customer_phone: cliente.phone || '',
        customer_email: cliente.email || '',
        delivery_address: [cliente.address, cliente.city].filter(Boolean).join(', ')
      });
    } else {
      setForm({ ...form, customer_id: '', customer_name: '', customer_phone: '', customer_email: '', delivery_address: '' });
    }
  };

  const handleSelezionaProdotto = (e) => {
    const id = e.target.value;
    const prodotto = prodotti.find(p => p.id === parseInt(id));
    if (prodotto) {
      setForm({
        ...form,
        product_id: id,
        product_sku: prodotto.sku || '',
        product_name: prodotto.name || '',
        product_description: prodotto.description || '',
        measures: prodotto.dimensions || '',
        fabric: '',
        color: prodotto.colors || '',
        accessories: prodotto.accessories || '',
        price: prodotto.price ? prodotto.price.toString() : ''
      });
    } else {
      setForm({ ...form, product_id: '', product_sku: '', product_name: '' });
    }
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, created_at: new Date().toISOString().split('T')[0] });
    setPreventivoCorrente(null);
    setModalita('form');
  };

  const handleModifica = (prev) => {
    setForm({
      id: prev.id,
      quote_number: prev.quote_number,
      created_at: prev.created_at || new Date().toISOString().split('T')[0],
      customer_id: prev.customer_id || '',
      customer_name: prev.customer_name || '',
      customer_phone: prev.customer_phone || '',
      customer_email: prev.customer_email || '',
      product_id: '',
      product_sku: prev.product_sku || '',
      product_name: prev.product_name || '',
      product_description: prev.product_description || '',
      measures: prev.measures || '',
      fabric: prev.fabric || '',
      color: prev.color || '',
      accessories: prev.accessories || '',
      price: prev.price || '',
      delivery_address: prev.delivery_address || '',
      internal_notes: prev.internal_notes || '',
      status: prev.status || 'draft'
    });
    setPreventivoCorrente(prev.id);
    setModalita('form');
  };

  const handleElimina = async (id) => {
    if (!window.confirm('Eliminare questo preventivo?')) return;
    const token = localStorage.getItem('sofa_token');
    try {
      const res = await fetch(`${API_URL}/api/admin/quotes/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': 'Basic ' + token }
      });
      if (res.ok) {
        setPreventivi(preventivi.filter(p => p.id !== id));
        setMessaggio('Preventivo eliminato');
        setTimeout(() => setMessaggio(''), 2000);
      }
    } catch (err) {
      setMessaggio('Errore: ' + err.message);
    }
  };

  const handleSalva = async () => {
    if (!form.customer_name.trim()) {
      setMessaggio('Inserire il nome del cliente');
      return;
    }
    if (!form.product_name.trim()) {
      setMessaggio('Inserire il nome del prodotto');
      return;
    }

    setSaving(true);
    const token = localStorage.getItem('sofa_token');
    const method = preventivoCorrente ? 'PUT' : 'POST';
    const url = preventivoCorrente
      ? `${API_URL}/api/admin/quotes/${preventivoCorrente}`
      : `${API_URL}/api/admin/quotes`;

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic ' + token
        },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        const data = await res.json();
        setMessaggio('Preventivo salvato correttamente');
        
        const updatedQuotes = await fetch(`${API_URL}/api/admin/quotes`, {
          headers: { 'Authorization': 'Basic ' + token }
        }).then(r => r.json());
        setPreventivi(updatedQuotes || []);
        
        setTimeout(() => {
          setModalita('lista');
          setMessaggio('');
        }, 1000);
      } else {
        setMessaggio('Errore nel salvataggio');
      }
    } catch (err) {
      setMessaggio('Errore: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRiapri = async (prev) => {
    if (!window.confirm('Riaprire questo preventivo? Tornerà nella lista attivi.')) return;
    const token = localStorage.getItem('sofa_token');
    try {
      const res = await fetch(`${API_URL}/api/admin/quotes/${prev.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic ' + token
        },
        body: JSON.stringify({ ...prev, status: 'draft' })
      });
      if (res.ok) {
        const updatedQuotes = await fetch(`${API_URL}/api/admin/quotes`, {
          headers: { 'Authorization': 'Basic ' + token }
        }).then(r => r.json());
        setPreventivi(updatedQuotes || []);
        setMessaggio(`Preventivo ${prev.quote_number} riaperto`);
        setTimeout(() => {
          setVista('attivi');
          setMessaggio('');
        }, 1500);
      }
    } catch (err) {
      setMessaggio('Errore: ' + err.message);
    }
  };

  const handleCambiaStato = async (id, nuovoStato) => {
    const prev = preventivi.find(p => p.id === id);
    if (!prev) return;
    const token = localStorage.getItem('sofa_token');
    try {
      await fetch(`${API_URL}/api/admin/quotes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic ' + token
        },
        body: JSON.stringify({ ...prev, status: nuovoStato })
      });
      const updatedQuotes = await fetch(`${API_URL}/api/admin/quotes`, {
        headers: { 'Authorization': 'Basic ' + token }
      }).then(r => r.json());
      setPreventivi(updatedQuotes || []);
    } catch (err) {
      setMessaggio('Errore: ' + err.message);
    }
  };

  const handleApriMaps = () => {
    if (!form.delivery_address.trim()) {
      setMessaggio('Inserire l\'indirizzo di consegna prima di aprire Maps');
      return;
    }
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(form.delivery_address)}`;
    window.open(url, '_blank');
  };

  const handleStampaPDF = (prev) => {
    const nomeNegozio = negozio.company_name || 'Piero Di Simone Salotti';
    const indirizzo = [negozio.address, negozio.cap, negozio.city, negozio.provincia].filter(Boolean).join(', ');
    const pIva = negozio.vat_number || '';
    const telefono = negozio.phone || '';
    const email = negozio.email || '';
    const logo = negozio.logo_url || '';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Preventivo ${prev.quote_number}</title>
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
          .consegna-box strong { font-size: 8pt; text-transform: uppercase; letter-spacing: 0.08em; color: #886000; display: block; margin-bottom: 0.5rem; }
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
          <p>N. ${prev.quote_number} del ${new Date(prev.created_at).toLocaleDateString('it-IT')}</p>
        </div>

        <div class="info-box">
          <div>
            <h4>Spett.le Cliente</h4>
            <p><strong>${prev.customer_name}</strong></p>
            ${prev.customer_phone ? `<p>Tel: ${prev.customer_phone}</p>` : ''}
            ${prev.customer_email ? `<p>${prev.customer_email}</p>` : ''}
          </div>
          <div style="text-align: right;">
            <h4>Validita offerta</h4>
            <p>30 giorni dalla data di emissione</p>
            <h4 style="margin-top: 1rem;">Stato</h4>
            <p>${prev.status}</p>
          </div>
        </div>

        <div class="prodotto">
          <h3>${prev.product_name}</h3>
          ${prev.product_sku ? `<p style="font-size: 9pt; color: #888; margin-top: -0.8rem;">Cod. ${prev.product_sku}</p>` : ''}
        </div>

        ${prev.product_description ? `
        <div class="descrizione">
          <strong>Descrizione</strong>
          <p>${prev.product_description}</p>
        </div>
        ` : ''}

        <div class="dettagli">
          ${prev.measures ? `<div class="dettaglio"><strong>Misure</strong><span>${prev.measures}</span></div>` : ''}
          ${prev.fabric ? `<div class="dettaglio"><strong>Tessuto</strong><span>${prev.fabric}</span></div>` : ''}
          ${prev.color ? `<div class="dettaglio"><strong>Colore</strong><span>${prev.color}</span></div>` : ''}
          ${prev.accessories ? `<div class="dettaglio"><strong>Accessori</strong><span>${prev.accessories}</span></div>` : ''}
        </div>

        ${prev.delivery_address ? `
          <div class="consegna-box">
            <strong>Consegnare a</strong>
            <p style="margin: 0; font-size: 11pt;">${prev.delivery_address}</p>
          </div>
        ` : ''}

        ${prev.internal_notes ? `
          <div class="note">
            <strong>Note</strong>
            <p>${prev.internal_notes}</p>
          </div>
        ` : ''}

        ${prev.price ? `
          <div class="prezzo-box">
            <p>Totale preventivo</p>
            <p class="totale">Euro ${prev.price}</p>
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

  const handleInviaWhatsApp = (prev) => {
    const numero = prev.customer_phone;
    if (!numero) {
      setMessaggio('Il cliente non ha un numero di telefono');
      return;
    }
    const nomeNegozio = negozio.company_name || 'Piero Di Simone Salotti';
    const testo = `Gentile ${prev.customer_name},\n\n` +
      `Le inviamo il preventivo N. ${prev.quote_number} relativo al prodotto "${prev.product_name}".\n` +
      `Restiamo a disposizione per eventuali chiarimenti.\n\n` +
      `Cordiali saluti,\n${nomeNegozio}`;
    const numeroPulito = numero.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${numeroPulito}?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const preventiviAttivi = preventivi.filter(p => p.status === 'draft' || p.status === 'sent');
  const preventiviArchivio = preventivi.filter(p => p.status === 'accepted' || p.status === 'contract');

  const anniDisponibili = [...new Set(preventiviArchivio.map(p => p.created_at ? p.created_at.split('-')[0] : null))].filter(Boolean).sort((a, b) => b.localeCompare(a));

  const preventiviArchivioFiltrati = preventiviArchivio.filter(p => {
    const q = ricercaArchivio.toLowerCase();
    const matchRicerca = !ricercaArchivio ||
      (p.customer_name || '').toLowerCase().includes(q) ||
      (p.product_name || '').toLowerCase().includes(q) ||
      (p.quote_number || '').toLowerCase().includes(q);
    const matchAnno = !filtroAnno || (p.created_at && p.created_at.startsWith(filtroAnno));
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
    draft: { bg: '#f5f5f5', color: '#666', testo: 'Bozza' },
    sent: { bg: '#e3f2fd', color: '#1565c0', testo: 'Inviato' },
    accepted: { bg: '#e8f5e9', color: '#2e7d32', testo: 'Accettato' },
    contract: { bg: '#fff3e0', color: '#e65100', testo: 'Contratto' }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento preventivi...</div>;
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
              N. <strong style={{ fontFamily: 'monospace' }}>{form.quote_number || 'Da generare'}</strong>
            </p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna alla lista</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Data</label>
            <input type="date" name="created_at" value={form.created_at} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Stato</label>
            <select name="status" value={form.status} onChange={handleChange} style={inputStyle}>
              <option value="draft">Bozza</option>
              <option value="sent">Inviato</option>
              <option value="accepted">Accettato</option>
              <option value="contract">Convertito in contratto</option>
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Cliente dall'archivio</label>
            <select name="customer_id" value={form.customer_id} onChange={handleSelezionaCliente} style={inputStyle}>
              <option value="">-- Seleziona un cliente --</option>
              {clienti.map(c => (
                <option key={c.id} value={c.id}>{c.customer_code} - {c.name} {c.surname}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Nome cliente *</label>
            <input type="text" name="customer_name" value={form.customer_name} onChange={handleChange} placeholder="Es. Mario Rossi" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Telefono cliente</label>
            <input type="text" name="customer_phone" value={form.customer_phone} onChange={handleChange} placeholder="Es. 393331234567" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Email cliente</label>
            <input type="email" name="customer_email" value={form.customer_email} onChange={handleChange} placeholder="Es. mario@email.it" style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Prodotto dall'archivio *</label>
            <select name="product_id" value={form.product_id} onChange={handleSelezionaProdotto} style={inputStyle}>
              <option value="">-- Seleziona un prodotto --</option>
              {prodotti.map(p => (
                <option key={p.id} value={p.id}>{p.sku} - {p.name}</option>
              ))}
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Nome prodotto</label>
            <input type="text" name="product_name" value={form.product_name} onChange={handleChange} style={{ ...inputStyle, background: '#f8f8f8' }} readOnly />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione</label>
            <textarea name="product_description" value={form.product_description} onChange={handleChange} rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div>
            <label style={labelStyle}>Misure</label>
            <input type="text" name="measures" value={form.measures} onChange={handleChange} placeholder="Es. L 220 x P 90 x H 85 cm" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Prezzo (Euro)</label>
            <input type="text" name="price" value={form.price} onChange={handleChange} placeholder="Es. 2450" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Tessuto scelto</label>
            <input type="text" name="fabric" value={form.fabric} onChange={handleChange} placeholder="Es. Velluto" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Colore scelto</label>
            <input type="text" name="color" value={form.color} onChange={handleChange} placeholder="Es. Grigio antracite" style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Accessori</label>
            <input type="text" name="accessories" value={form.accessories} onChange={handleChange} placeholder="Es. Cuscini decorativi" style={inputStyle} />
          </div>

          {/* SEZIONE CONSEGNARE A + MAPS */}
          <div style={{ gridColumn: '1 / -1', padding: '1.2rem', background: '#fff9e6', border: '1px solid #f0c040', borderRadius: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
              <label style={{ ...labelStyle, margin: 0, color: '#886000', fontWeight: '600' }}>Consegnare a questo indirizzo</label>
              <button onClick={handleApriMaps} style={buttonMapsStyle} title="Apri Google Maps">
                📍 Apri Maps
              </button>
            </div>
            <textarea
              name="delivery_address"
              value={form.delivery_address}
              onChange={handleChange}
              rows="2"
              placeholder="Es. Via Roma 123, 92024 Canicatti (AG)"
              style={{ ...inputStyle, resize: 'vertical', background: '#fff' }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Note interne</label>
            <textarea name="internal_notes" value={form.internal_notes} onChange={handleChange} rows="3" placeholder="Note aggiuntive..." style={{ ...inputStyle, resize: 'vertical' }} />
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

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <button onClick={handleSalva} disabled={saving} style={{ ...buttonStyle, opacity: saving ? 0.6 : 1 }}>
            {saving ? 'Salvataggio...' : 'Salva preventivo'}
          </button>
          <button onClick={() => handleStampaPDF(form)} style={buttonSecondaryStyle}>Anteprima PDF</button>
          <button onClick={() => handleInviaWhatsApp(form)} style={buttonSecondaryStyle}>Invia WhatsApp</button>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Annulla</button>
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
          background: messaggio.includes('correttamente') || messaggio.includes('riaperto') || messaggio.includes('eliminato') ? '#e8f5e9' : '#ffebee',
          color: messaggio.includes('correttamente') || messaggio.includes('riaperto') || messaggio.includes('eliminato') ? '#2e7d32' : '#c62828',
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
                    <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{p.quote_number}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{new Date(p.created_at).toLocaleDateString('it-IT')}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{p.customer_name}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.product_name}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.price ? `Euro ${p.price}` : '-'}</td>
                      <td style={{ padding: '0.8rem' }}>
                        <select
                          value={p.status}
                          onChange={(e) => handleCambiaStato(p.id, e.target.value)}
                          style={{
                            padding: '0.3rem 0.5rem',
                            background: statoLabel[p.status]?.bg || '#f5f5f5',
                            color: statoLabel[p.status]?.color || '#666',
                            border: 'none',
                            borderRadius: '3px',
                            fontSize: '0.75rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="draft">Bozza</option>
                          <option value="sent">Inviato</option>
                          <option value="accepted">Accettato</option>
                          <option value="contract">Contratto</option>
                        </select>
                      </td>
                      <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                        <button onClick={() => handleModifica(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Modifica</button>
                        <button onClick={() => handleStampaPDF(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>PDF</button>
                        <button onClick={() => handleInviaWhatsApp(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>WhatsApp</button>
                        <button onClick={() => handleElimina(p.id)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem', color: '#c62828', borderColor: '#c62828' }}>Elimina</button>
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
                    <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{p.quote_number}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{new Date(p.created_at).toLocaleDateString('it-IT')}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{p.customer_name}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.product_name}</td>
                      <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.price ? `Euro ${p.price}` : '-'}</td>
                      <td style={{ padding: '0.8rem' }}>
                        <span style={{
                          padding: '0.2rem 0.6rem',
                          background: statoLabel[p.status]?.bg || '#f5f5f5',
                          color: statoLabel[p.status]?.color || '#666',
                          fontSize: '0.75rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          borderRadius: '3px'
                        }}>
                          {statoLabel[p.status]?.testo || p.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                        <button onClick={() => handleModifica(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Vedi</button>
                        <button onClick={() => handleStampaPDF(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>PDF</button>
                        {p.status === 'accepted' && (
                          <button onClick={async () => {
                            const token = localStorage.getItem('sofa_token');
                            await fetch(`${API_URL}/api/admin/quotes/${p.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json', 'Authorization': 'Basic ' + token },
                              body: JSON.stringify({ ...p, status: 'contract' })
                            });
                            const updatedQuotes = await fetch(`${API_URL}/api/admin/quotes`, {
                              headers: { 'Authorization': 'Basic ' + token }
                            }).then(r => r.json());
                            setPreventivi(updatedQuotes || []);
                            setMessaggio(`Preventivo ${p.quote_number} convertito in contratto`);
                            setTimeout(() => setMessaggio(''), 2000);
                          }} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Contratto</button>
                        )}
                        <button onClick={() => handleRiapri(p)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Riapri</button>
                        <button onClick={() => handleElimina(p.id)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem', color: '#c62828', borderColor: '#c62828' }}>Elimina</button>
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
