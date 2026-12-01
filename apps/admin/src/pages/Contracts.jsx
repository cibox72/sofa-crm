import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Contracts() {
  const [contratti, setContratti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [modalita, setModalita] = useState('lista');
  const [contrattoCorrente, setContrattoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/contratti`).then(r => r.json()),
      fetch(`${API_URL}/api/negozio`).then(r => r.json())
    ])
      .then(([contr, neg]) => {
        setContratti(contr || []);
        setNegozio(neg || {});
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  }, []);

  const formVuoto = {
    numeroContratto: '',
    dataContratto: new Date().toISOString().split('T')[0],
    nomeCliente: '',
    telefonoCliente: '',
    nomeProdotto: '',
    prodottoId: '',
    descrizione: '',
    misure: '',
    tessuto: '',
    colore: '',
    accessori: '',
    prezzo: '',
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

  const handleNuovo = () => {
    const anno = new Date().getFullYear();
    const progressivo = (contratti.length + 1).toString().padStart(4, '0');
    setForm({ ...formVuoto, numeroContratto: `CON-${anno}-${progressivo}` });
    setContrattoCorrente(null);
    setModalita('form');
  };

  const handleModifica = (contr) => {
    setForm({
      numeroContratto: contr.numero_contratto,
      dataContratto: contr.data_contratto,
      nomeCliente: contr.nome_cliente,
      telefonoCliente: contr.telefono_cliente,
      nomeProdotto: contr.nome_prodotto,
      prodottoId: contr.prodotto_id,
      descrizione: contr.descrizione,
      misure: contr.misure,
      tessuto: contr.tessuto,
      colore: contr.colore,
      accessori: contr.accessori,
      prezzo: contr.prezzo,
      dataConsegna: contr.data_consegna,
      condizioniPagamento: contr.condizioni_pagamento,
      garanzia: contr.garanzia,
      note: contr.note,
      stato: contr.stato
    });
    setContrattoCorrente(contr.numero_contratto);
    setModalita('form');
  };

  const handleElimina = (numero) => {
    if (window.confirm('Eliminare questo contratto?')) {
      setSaving(true);
      fetch(`${API_URL}/api/contratti/${encodeURIComponent(numero)}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          const aggiornati = contratti.filter(c => c.numero_contratto !== numero);
          setContratti(aggiornati);
          setSaving(false);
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
      nomeProdotto: form.nomeProdotto,
      prodottoId: form.prodottoId,
      descrizione: form.descrizione,
      misure: form.misure,
      tessuto: form.tessuto,
      colore: form.colore,
      accessori: form.accessori,
      prezzo: form.prezzo,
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
          fetch(`${API_URL}/api/contratti`)
            .then(res => res.json())
            .then(data => {
              setContratti(data || []);
              setMessaggio('Contratto salvato correttamente');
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
    const nomeProdotto = contr.nome_prodotto || contr.nomeProdotto;
    const prodottoId = contr.prodotto_id || contr.prodottoId;
    const descrizione = contr.descrizione || '';
    const misure = contr.misure || '';
    const tessuto = contr.tessuto || '';
    const colore = contr.colore || '';
    const accessori = contr.accessori || '';
    const prezzo = contr.prezzo || '';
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
            ${pIva ? `<p>P.IVA: ${pIva}</p>` : ''}
          </div>
          <div class="parte">
            <h4>Il Cliente</h4>
            <p><strong>${nomeCliente}</strong></p>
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
            <h4>Tempi di consegna</h4>
            <p>La consegna del prodotto avverra entro il <strong>${dataConsegna ? new Date(dataConsegna).toLocaleDateString('it-IT') : '___/___/______'}</strong>, salvo cause di forza maggiore.</p>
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

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento contratti...</div>;
  }

  if (modalita === 'lista') {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Contratti</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              {contratti.length} {contratti.length === 1 ? 'contratto registrato' : 'contratti registrati'}
            </p>
          </div>
          <button onClick={handleNuovo} style={buttonStyle}>Nuovo contratto</button>
        </div>

        {contratti.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
            Nessun contratto. I preventivi accettati appariranno qui dopo la conversione.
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
                  <th style={{ padding: '0.8rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Azioni</th>
                </tr>
              </thead>
              <tbody>
                {contratti.map(c => (
                  <tr key={c.numero_contratto} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{c.numero_contratto}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{new Date(c.data_contratto).toLocaleDateString('it-IT')}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{c.nome_cliente}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.nome_prodotto}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.prezzo ? `Euro ${c.prezzo}` : '-'}</td>
                    <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                      <button onClick={() => handleModifica(c)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Modifica</button>
                      <button onClick={() => handleStampaPDF(c)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>PDF</button>
                      <button onClick={() => handleElimina(c.numero_contratto)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem', color: '#c62828', borderColor: '#c62828' }}>Elimina</button>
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
          <label style={labelStyle}>Data consegna prevista</label>
          <input type="date" name="dataConsegna" value={form.dataConsegna} onChange={handleChange} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Nome cliente *</label>
          <input type="text" name="nomeCliente" value={form.nomeCliente} onChange={handleChange} placeholder="Es. Mario Rossi" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Telefono cliente</label>
          <input type="text" name="telefonoCliente" value={form.telefonoCliente} onChange={handleChange} placeholder="Es. 393331234567" style={inputStyle} />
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
          {saving ? 'Salvataggio...' : 'Salva contratto'}
        </button>
        <button onClick={() => handleStampaPDF(form)} style={buttonSecondaryStyle}>Anteprima PDF</button>
        <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Annulla</button>
      </div>
    </div>
  );
}

export default Contracts;
