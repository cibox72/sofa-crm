import React, { useState, useEffect } from 'react';

function Products() {
  const [prodotti, setProdotti] = useState([]);
  const [modalita, setModalita] = useState('lista');
  const [prodottoCorrente, setProdottoCorrente] = useState(null);
  const [guidaAperta, setGuidaAperta] = useState(false);
  const [messaggioSalvataggio, setMessaggioSalvataggio] = useState('');
  const [numeroWhatsApp, setNumeroWhatsApp] = useState('');
  const [nomeCliente, setNomeCliente] = useState('');

  useEffect(() => {
    const salvati = localStorage.getItem('prodotti_catalogo');
    if (salvati) {
      setProdotti(JSON.parse(salvati));
    }
  }, []);

  const formVuoto = {
    id: '',
    nome: '',
    descrizione: '',
    tessuti: '',
    colori: '',
    misure: '',
    immagini: '',
    prezzo: ''
  };

  const [form, setForm] = useState(formVuoto);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggioSalvataggio('');
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, id: 'DIV-' + Date.now().toString().slice(-6) });
    setProdottoCorrente(null);
    setModalita('form');
    setNumeroWhatsApp('');
    setNomeCliente('');
  };

  const handleModifica = (prodotto) => {
    setForm(prodotto);
    setProdottoCorrente(prodotto.id);
    setModalita('form');
    setNumeroWhatsApp('');
    setNomeCliente('');
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare questo prodotto?')) {
      const aggiornati = prodotti.filter(p => p.id !== id);
      setProdotti(aggiornati);
      localStorage.setItem('prodotti_catalogo', JSON.stringify(aggiornati));
    }
  };

  const handleSalva = () => {
    if (!form.nome.trim()) {
      setMessaggioSalvataggio('Inserire almeno il nome del prodotto');
      return;
    }

    let aggiornati;
    if (prodottoCorrente) {
      aggiornati = prodotti.map(p => p.id === form.id ? form : p);
    } else {
      aggiornati = [...prodotti, form];
    }

    setProdotti(aggiornati);
    localStorage.setItem('prodotti_catalogo', JSON.stringify(aggiornati));
    setMessaggioSalvataggio('Prodotto salvato correttamente');
    setTimeout(() => {
      setModalita('lista');
      setMessaggioSalvataggio('');
    }, 1500);
  };

  const handleInviaWhatsApp = () => {
    if (!numeroWhatsApp.trim()) {
      setMessaggioSalvataggio('Inserire il numero di telefono');
      return;
    }

    const negozio = JSON.parse(localStorage.getItem('negozio_dati') || '{}');
    const nomeNegozio = negozio.nomeAzienda || 'Il nostro negozio';
    const urlVetrina = window.location.origin + '/vetrina';

    const messaggio = `Gentile Cliente${nomeCliente ? ' ' + nomeCliente : ''},\n\n` +
      `come concordato Le invio il link al nostro catalogo divani.\n` +
      `Potra visionare modelli, misure e disponibilita dei tessuti.\n\n` +
      `${urlVetrina}\n\n` +
      `Resto a disposizione per qualsiasi informazione.\n\n` +
      `Cordiali saluti,\n${nomeNegozio}`;

    const numeroPulito = numeroWhatsApp.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${numeroPulito}?text=${encodeURIComponent(messaggio)}`;
    window.open(url, '_blank');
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

  // VISTA LISTA
  if (modalita === 'lista') {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Catalogo Prodotti</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              {prodotti.length} {prodotti.length === 1 ? 'prodotto registrato' : 'prodotti registrati'}
            </p>
          </div>
          <button onClick={handleNuovo} style={buttonStyle}>
            Nuovo prodotto
          </button>
        </div>

        {prodotti.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
            Nessun prodotto nel catalogo. Clicca "Nuovo prodotto" per iniziare.
          </div>
        ) : (
          <div style={{ border: '1px solid #e5e5e5' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f8f8', borderBottom: '1px solid #e5e5e5' }}>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Codice</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Nome</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Tessuti</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Colori</th>
                  <th style={{ padding: '0.8rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Azioni</th>
                </tr>
              </thead>
              <tbody>
                {prodotti.map(p => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace', color: '#555' }}>{p.id}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{p.nome}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', color: '#666' }}>{p.tessuti || '-'}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', color: '#666' }}>{p.colori || '-'}</td>
                    <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                      <button onClick={() => handleModifica(p)} style={{ ...buttonSecondaryStyle, padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>Modifica</button>
                      <button onClick={() => handleElimina(p.id)} style={{ ...buttonSecondaryStyle, padding: '0.4rem 0.8rem', fontSize: '0.75rem', color: '#c62828', borderColor: '#c62828' }}>Elimina</button>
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

  // VISTA FORM
  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
            {prodottoCorrente ? 'Modifica prodotto' : 'Nuovo prodotto'}
          </h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            Codice: <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong>
          </p>
        </div>
        <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>
          Torna alla lista
        </button>
      </div>

      {/* GUIDA CARICAMENTO FOTO */}
      <div style={{ marginBottom: '2rem', border: '1px solid #e0e0e0', borderRadius: '4px', overflow: 'hidden' }}>
        <button
          onClick={() => setGuidaAperta(!guidaAperta)}
          style={{
            width: '100%',
            padding: '1rem 1.2rem',
            background: '#f8f8f8',
            border: 'none',
            cursor: 'pointer',
            textAlign: 'left',
            fontSize: '0.85rem',
            fontWeight: '500',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <span>Guida al caricamento delle immagini</span>
          <span style={{ fontSize: '1.2rem' }}>{guidaAperta ? '−' : '+'}</span>
        </button>
        {guidaAperta && (
          <div style={{ padding: '1.5rem', background: '#fff', borderTop: '1px solid #e0e0e0' }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '0.95rem' }}>Come caricare le foto dei prodotti</h4>
            <ol style={{ paddingLeft: '1.5rem', lineHeight: '1.8', fontSize: '0.9rem', color: '#333' }}>
              <li>Apri il sito <a href="https://imgbb.com" target="_blank" rel="noopener noreferrer" style={{ color: '#111', fontWeight: '500' }}>imgbb.com</a> in una nuova scheda</li>
              <li>Clicca su "Start uploading" o trascina le foto nella pagina</li>
              <li>Seleziona le foto del divano (consigliato: fronte, lato, dettaglio tessuto, retro)</li>
              <li>Attendi il caricamento (pochi secondi)</li>
              <li>Clicca su "Get share links" e copia il link diretto di ogni immagine (quello che finisce con .jpg o .png)</li>
              <li>Torna qui e incolla ogni URL in una riga separata nel campo "URL immagini" qui sotto</li>
            </ol>
            <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '1rem', fontStyle: 'italic' }}>
              Nota: il servizio e gratuito e non richiede registrazione. Le immagini restano online indefinitely.
            </p>
          </div>
        )}
      </div>

      {/* FORM PRODOTTO */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
        <div>
          <label style={labelStyle}>Nome prodotto *</label>
          <input type="text" name="nome" value={form.nome} onChange={handleChange} placeholder="Es. Divano Milano 001" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Prezzo (opzionale)</label>
          <input type="text" name="prezzo" value={form.prezzo} onChange={handleChange} placeholder="Es. 2.450,00" style={inputStyle} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Descrizione</label>
          <textarea name="descrizione" value={form.descrizione} onChange={handleChange} rows="4" placeholder="Descrizione del prodotto..." style={{ ...inputStyle, resize: 'vertical' }} />
        </div>
        <div>
          <label style={labelStyle}>Tessuti disponibili</label>
          <input type="text" name="tessuti" value={form.tessuti} onChange={handleChange} placeholder="Es. Lino, Velluto, Cotone" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Colori disponibili</label>
          <input type="text" name="colori" value={form.colori} onChange={handleChange} placeholder="Es. Grigio, Beige, Blu" style={inputStyle} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Misure</label>
          <input type="text" name="misure" value={form.misure} onChange={handleChange} placeholder="Es. L 220 x P 90 x H 85 cm" style={inputStyle} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>URL immagini (uno per riga)</label>
          <textarea name="immagini" value={form.immagini} onChange={handleChange} rows="4" placeholder={"https://i.ibb.co/xxx/foto1.jpg\nhttps://i.ibb.co/yyy/foto2.jpg"} style={{ ...inputStyle, resize: 'vertical', fontFamily: 'monospace', fontSize: '0.85rem' }} />
          {form.immagini && (
            <div style={{ marginTop: '0.8rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {form.immagini.split('\n').filter(u => u.trim()).map((url, i) => (
                <img key={i} src={url.trim()} alt={`Anteprima ${i + 1}`} style={{ width: '80px', height: '80px', objectFit: 'cover', border: '1px solid #e0e0e0', borderRadius: '4px' }} onError={(e) => { e.target.style.display = 'none'; }} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* INVIO WHATSAPP */}
      <div style={{ padding: '1.5rem', background: '#f8f8f8', border: '1px solid #e0e0e0', borderRadius: '4px', marginBottom: '1.5rem' }}>
        <h4 style={{ marginBottom: '1rem', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Invio catalogo al cliente</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <label style={labelStyle}>Nome cliente (opzionale)</label>
            <input type="text" value={nomeCliente} onChange={(e) => setNomeCliente(e.target.value)} placeholder="Es. Mario Rossi" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Numero WhatsApp *</label>
            <input type="text" value={numeroWhatsApp} onChange={(e) => setNumeroWhatsApp(e.target.value)} placeholder="Es. 393331234567" style={inputStyle} />
          </div>
        </div>
        <p style={{ fontSize: '0.8rem', color: '#666', marginBottom: '1rem' }}>
          Verra aperto WhatsApp con un messaggio di cortesia contenente il link alla vetrina del catalogo.
        </p>
        <button onClick={handleInviaWhatsApp} style={buttonSecondaryStyle}>
          Invia via WhatsApp
        </button>
      </div>

      {/* MESSAGGIO E PULSANTI */}
      {messaggioSalvataggio && (
        <div style={{ padding: '0.8rem', background: messaggioSalvataggio.includes('correttamente') ? '#e8f5e9' : '#ffebee', color: messaggioSalvataggio.includes('correttamente') ? '#2e7d32' : '#c62828', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.9rem' }}>
          {messaggioSalvataggio}
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button onClick={handleSalva} style={buttonStyle}>
          Salva prodotto
        </button>
        <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>
          Annulla
        </button>
      </div>
    </div>
  );
}

export default Products;
