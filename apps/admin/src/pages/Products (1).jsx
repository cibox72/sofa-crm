import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Products() {
  const [prodotti, setProdotti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [modalita, setModalita] = useState('lista');
  const [prodottoCorrente, setProdottoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [ricerca, setRicerca] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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

  useEffect(() => {
    caricaDati();
  }, []);

  const caricaDati = () => {
    Promise.all([
      fetch(`${API_URL}/api/prodotti`).then(r => r.json()),
      fetch(`${API_URL}/api/negozio`).then(r => r.json())
    ])
      .then(([prod, neg]) => {
        setProdotti(prod || []);
        setNegozio(neg || {});
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const generaCodice = () => {
    const num = (prodotti.length + 1).toString().padStart(3, '0');
    return `DIV-${num}`;
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, id: generaCodice() });
    setProdottoCorrente(null);
    setModalita('form');
    setMessaggio('');
  };

  const handleVedi = (p) => {
    setForm({
      id: p.id,
      nome: p.nome || '',
      descrizione: p.descrizione || '',
      tessuti: p.tessuti || '',
      colori: p.colori || '',
      misure: p.misure || '',
      immagini: p.immagini || '',
      prezzo: p.prezzo || ''
    });
    setProdottoCorrente(p.id);
    setModalita('vista');
    setMessaggio('');
  };

  const handleModifica = (p) => {
    setForm({
      id: p.id,
      nome: p.nome || '',
      descrizione: p.descrizione || '',
      tessuti: p.tessuti || '',
      colori: p.colori || '',
      misure: p.misure || '',
      immagini: p.immagini || '',
      prezzo: p.prezzo || ''
    });
    setProdottoCorrente(p.id);
    setModalita('form');
    setMessaggio('');
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare definitivamente questo modello dal catalogo?')) {
      setSaving(true);
      fetch(`${API_URL}/api/prodotti/${encodeURIComponent(id)}`, { method: 'DELETE' })
        .then(r => r.json())
        .then(() => {
          setProdotti(prodotti.filter(p => p.id !== id));
          setSaving(false);
          setModalita('lista');
          setMessaggio('Modello eliminato');
          setTimeout(() => setMessaggio(''), 2000);
        })
        .catch(err => {
          setMessaggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const handleSalva = () => {
    if (!form.nome.trim()) {
      setMessaggio('Inserire il nome del modello');
      return;
    }

    setSaving(true);
    const method = prodottoCorrente ? 'PUT' : 'POST';
    const url = prodottoCorrente
      ? `${API_URL}/api/prodotti/${encodeURIComponent(form.id)}`
      : `${API_URL}/api/prodotti`;

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
      .then(r => r.json())
      .then(data => {
        if (data.ok) {
          caricaDati();
          setMessaggio('Modello salvato correttamente');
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

  const handleInviaCatalogoWhatsApp = () => {
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const indirizzoNegozio = negozio.indirizzo
      ? `${negozio.indirizzo}, ${negozio.citta || ''}`.trim()
      : 'Via Cimabue 13, Canicatti (AG)';
    const linkVetrina = 'https://sofa-crm.pages.dev/vetrina';
    const testo = `Gentile Cliente,\n\n` +
      `Siamo lieti di inviarle il catalogo aggiornato dei nostri divani e salotti artigianali.\n` +
      `Può consultare i modelli, le misure e i rivestimenti disponibili direttamente online qui:\n${linkVetrina}\n\n` +
      `Restiamo a sua completa disposizione per consulenze o preventivi su misura.\n\n` +
      `Cordiali saluti,\n${nomeNegozio}\n${indirizzoNegozio}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const handleInviaModelloWhatsApp = (prodotto) => {
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const indirizzoNegozio = negozio.indirizzo
      ? `${negozio.indirizzo}, ${negozio.citta || ''}`.trim()
      : 'Via Cimabue 13, Canicatti (AG)';
    const linkVetrina = 'https://sofa-crm.pages.dev/vetrina';
    const testo = `Gentile Cliente,\n\n` +
      `Le presentiamo il modello "${prodotto.nome}" (Cod. ${prodotto.id}) della collezione ${nomeNegozio}.\n` +
      `Può vederlo nella nostra vetrina online:\n${linkVetrina}\n\n` +
      `Restiamo a disposizione per qualsiasi informazione.\n\n` +
      `Cordiali saluti,\n${nomeNegozio}\n${indirizzoNegozio}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const prodottiFiltrati = prodotti.filter(p => {
    if (!ricerca.trim()) return true;
    const q = ricerca.toLowerCase();
    return (
      (p.id || '').toLowerCase().includes(q) ||
      (p.nome || '').toLowerCase().includes(q) ||
      (p.descrizione || '').toLowerCase().includes(q)
    );
  });

  const estraiListaImmagini = (testoImmagini) => {
    if (!testoImmagini) return [];
    return testoImmagini
      .split('\n')
      .map(url => url.trim())
      .filter(url => url.startsWith('http'));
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
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento catalogo...</div>;
  }

  // MODALITA VISTA (Sola lettura)
  if (modalita === 'vista') {
    const listaImg = estraiListaImmagini(form.immagini);
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>{form.nome}</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Codice: <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong>
            </p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna al catalogo</button>
        </div>

        {listaImg.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {listaImg.map((url, idx) => (
              <div key={idx} style={{ border: '1px solid #e0e0e0', padding: '0.4rem', background: '#fff' }}>
                <img src={url} alt={`${form.nome} ${idx + 1}`} style={{ width: '100%', height: '180px', objectFit: 'cover', display: 'block' }} />
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione</label>
            <div style={{ ...inputReadOnlyStyle, minHeight: '60px', whiteSpace: 'pre-wrap' }}>{form.descrizione || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Misure</label>
            <div style={inputReadOnlyStyle}>{form.misure || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Prezzo di listino (Euro)</label>
            <div style={inputReadOnlyStyle}>{form.prezzo ? `Euro ${form.prezzo}` : '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Tessuti disponibili</label>
            <div style={inputReadOnlyStyle}>{form.tessuti || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Colori disponibili</label>
            <div style={inputReadOnlyStyle}>{form.colori || '-'}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
          <button onClick={() => setModalita('form')} style={buttonStyle}>Modifica</button>
          <button onClick={() => handleInviaModelloWhatsApp(form)} style={buttonSecondaryStyle}>Invia su WhatsApp</button>
          <button onClick={() => handleElimina(form.id)} style={buttonDangerStyle}>Elimina</button>
        </div>
      </div>
    );
  }

  // MODALITA FORM (Creazione / Modifica)
  if (modalita === 'form') {
    const anteprimaImg = estraiListaImmagini(form.immagini);
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
              {prodottoCorrente ? 'Modifica modello' : 'Nuovo modello'}
            </h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Codice: <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong>
            </p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna al catalogo</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Codice modello</label>
            <input type="text" name="id" value={form.id} onChange={handleChange} readOnly={!!prodottoCorrente} style={prodottoCorrente ? inputReadOnlyStyle : inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Prezzo indicativo (Euro)</label>
            <input type="text" name="prezzo" value={form.prezzo} onChange={handleChange} placeholder="es. 1.850" style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Nome modello *</label>
            <input type="text" name="nome" value={form.nome} onChange={handleChange} placeholder="es. Divano Angolare Milano" style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione</label>
            <textarea name="descrizione" value={form.descrizione} onChange={handleChange} rows="4" placeholder="Struttura in legno massello, imbottitura in poliuretano espanso..." style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div>
            <label style={labelStyle}>Misure</label>
            <input type="text" name="misure" value={form.misure} onChange={handleChange} placeholder="es. L 280 x P 165 x H 88 cm" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Tessuti disponibili</label>
            <input type="text" name="tessuti" value={form.tessuti} onChange={handleChange} placeholder="es. Velluto, Microfibra, Pelle" style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Colori disponibili</label>
            <input type="text" name="colori" value={form.colori} onChange={handleChange} placeholder="es. Tortora, Grigio Perla, Antracite" style={inputStyle} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>Link immagini (uno per riga)</label>
              <a
                href="https://postimages.org/"
                target="_blank"
                rel="noreferrer"
                style={{
                  padding: '0.4rem 0.9rem',
                  background: '#111',
                  color: '#fff',
                  textDecoration: 'none',
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  borderRadius: '3px'
                }}
              >
                Apri sito caricamento foto (Postimages)
              </a>
            </div>

            <textarea
              name="immagini"
              value={form.immagini}
              onChange={handleChange}
              rows="4"
              placeholder="Incolla qui gli URL diretti delle foto (es. https://i.postimg.cc/...)"
              style={{ ...inputStyle, resize: 'vertical' }}
            />

            <div style={{
              marginTop: '0.8rem',
              padding: '1rem',
              background: '#f8f8f8',
              borderLeft: '3px solid #111',
              borderRadius: '0 4px 4px 0',
              fontSize: '0.85rem',
              color: '#333'
            }}>
              <strong style={{ display: 'block', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.08em', marginBottom: '0.5rem', color: '#111' }}>
                Guida rapida: come caricare le foto e ottenere i link
              </strong>
              <ol style={{ margin: 0, paddingLeft: '1.2rem', lineHeight: '1.6' }}>
                <li>Clicca sul pulsante nero <strong>"Apri sito caricamento foto (Postimages)"</strong> qui sopra.</li>
                <li>Carica una o più immagini del modello dal tuo computer o smartphone.</li>
                <li>Nella schermata dei risultati, copia il <strong>"Link diretto"</strong> (quello che inizia con <code>https://i.postimg.cc/...</code> e finisce con <code>.jpg</code> o <code>.png</code>).</li>
                <li>Torna in questa scheda e incolla il link (o i link, <strong>uno per ogni riga</strong>) nel riquadro qui sopra.</li>
              </ol>
            </div>

            {anteprimaImg.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <span style={{ ...labelStyle, marginBottom: '0.5rem' }}>Anteprima immagini collegate ({anteprimaImg.length})</span>
                <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                  {anteprimaImg.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt={`Anteprima ${i + 1}`}
                      style={{ width: '90px', height: '90px', objectFit: 'cover', border: '1px solid #ddd', borderRadius: '3px' }}
                    />
                  ))}
                </div>
              </div>
            )}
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
          <button onClick={() => setModalita(prodottoCorrente ? 'vista' : 'lista')} style={buttonSecondaryStyle}>Annulla</button>
        </div>
      </div>
    );
  }

  // MODALITA LISTA (Catalogo)
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Catalogo Prodotti</h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            {prodottiFiltrati.length} {prodottiFiltrati.length === 1 ? 'modello' : 'modelli'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button onClick={handleInviaCatalogoWhatsApp} style={buttonSecondaryStyle}>Invia catalogo WhatsApp</button>
          <button onClick={handleNuovo} style={buttonStyle}>Nuovo modello</button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1rem', border: '1px solid #e0e0e0', background: '#fafafa', marginBottom: '1.5rem', borderRadius: '4px', flexWrap: 'wrap' }}>
        <img
          src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent('https://sofa-crm.pages.dev/vetrina')}`}
          alt="QR Code Vetrina"
          style={{ width: '95px', height: '95px', border: '1px solid #ddd', background: '#fff', padding: '4px' }}
        />
        <div>
          <strong style={{ display: 'block', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>QR Code Vetrina Online</strong>
          <p style={{ fontSize: '0.85rem', color: '#666', margin: '0 0 0.6rem 0' }}>Inquadra per aprire subito il catalogo pubblico su smartphone.</p>
          <a
            href={`https://api.qrserver.com/v1/create-qr-code/?size=600x600&data=${encodeURIComponent('https://sofa-crm.pages.dev/vetrina')}`}
            download="QR-Vetrina-PieroDiSimone.png"
            target="_blank"
            rel="noreferrer"
            style={{ ...buttonSmallStyle, textDecoration: 'none', display: 'inline-block' }}
          >
            Scarica QR Alta Risoluzione
          </a>
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          value={ricerca}
          onChange={(e) => setRicerca(e.target.value)}
          placeholder="Cerca per codice, nome o descrizione..."
          style={{ width: '100%', maxWidth: '400px', padding: '0.7rem', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '0.9rem' }}
        />
      </div>

      {prodottiFiltrati.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
          Nessun modello presente. Clicca "Nuovo modello" per iniziare.
        </div>
      ) : (
        <div style={{ border: '1px solid #e5e5e5' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f8f8', borderBottom: '1px solid #e5e5e5' }}>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Foto</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Codice</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Modello</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Misure</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Prezzo</th>
                <th style={{ padding: '0.8rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Azioni</th>
              </tr>
            </thead>
            <tbody>
              {prodottiFiltrati.map(p => {
                const imgs = estraiListaImmagini(p.immagini);
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.6rem 0.8rem' }}>
                      {imgs.length > 0 ? (
                        <img src={imgs[0]} alt={p.nome} style={{ width: '50px', height: '50px', objectFit: 'cover', border: '1px solid #ddd' }} />
                      ) : (
                        <div style={{ width: '50px', height: '50px', background: '#f5f5f5', border: '1px solid #eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: '#999' }}>NO FOTO</div>
                      )}
                    </td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{p.id}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{p.nome}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.misure || '-'}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{p.prezzo ? `Euro ${p.prezzo}` : '-'}</td>
                    <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                      <button onClick={() => handleVedi(p)} style={buttonSmallStyle}>Vedi</button>
                      <button onClick={() => handleModifica(p)} style={buttonSmallStyle}>Modifica</button>
                      <button onClick={() => handleInviaModelloWhatsApp(p)} style={buttonSmallStyle}>WhatsApp</button>
                      <button onClick={() => handleElimina(p.id)} style={buttonSmallDangerStyle}>Elimina</button>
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

export default Products;
