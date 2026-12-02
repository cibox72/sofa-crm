import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Products() {
  const [prodotti, setProdotti] = useState([]);
  const [modalita, setModalita] = useState('lista');
  const [prodottoCorrente, setProdottoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [ricerca, setRicerca] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    caricaDati();
  }, []);

  const caricaDati = () => {
    fetch(`${API_URL}/api/prodotti`)
      .then(res => res.json())
      .then(data => {
        setProdotti(data || []);
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  };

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
    setMessaggio('');
  };

  const generaCodice = () => {
    const progressivo = (prodotti.length + 1).toString().padStart(3, '0');
    return `DIV-${progressivo}`;
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, id: generaCodice() });
    setProdottoCorrente(null);
    setModalita('form');
    setMessaggio('');
  };

  const handleVedi = (prod) => {
    setForm({
      id: prod.id,
      nome: prod.nome || '',
      descrizione: prod.descrizione || '',
      tessuti: prod.tessuti || '',
      colori: prod.colori || '',
      misure: prod.misure || '',
      immagini: prod.immagini || '',
      prezzo: prod.prezzo || ''
    });
    setProdottoCorrente(prod.id);
    setModalita('vista');
    setMessaggio('');
  };

  const handleModifica = (prod) => {
    setForm({
      id: prod.id,
      nome: prod.nome || '',
      descrizione: prod.descrizione || '',
      tessuti: prod.tessuti || '',
      colori: prod.colori || '',
      misure: prod.misure || '',
      immagini: prod.immagini || '',
      prezzo: prod.prezzo || ''
    });
    setProdottoCorrente(prod.id);
    setModalita('form');
    setMessaggio('');
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare definitivamente questo prodotto dal catalogo?')) {
      setSaving(true);
      fetch(`${API_URL}/api/prodotti/${encodeURIComponent(id)}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          setProdotti(prodotti.filter(p => p.id !== id));
          setSaving(false);
          setModalita('lista');
          setMessaggio('Prodotto eliminato');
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
      .then(res => res.json())
      .then(data => {
        if (data.ok) {
          caricaDati();
          setMessaggio('Prodotto salvato correttamente');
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
    const link = 'https://sofa-crm.pages.dev/vetrina';
    const testo = `Gentile Cliente,\n\nLa invitiamo a scoprire la nostra collezione artigianale nella vetrina online di Piero Di Simone Salotti:\n${link}\n\nRestiamo a sua completa disposizione per informazioni e preventivi personalizzati.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const handleInviaModelloWhatsApp = (prodotto) => {
    const link = 'https://sofa-crm.pages.dev/vetrina';
    const testo = `Gentile Cliente,\n\nLe presentiamo il modello "${prodotto.nome}" (${prodotto.id}) di Piero Di Simone Salotti.\n\nPuò vederlo nella nostra vetrina online:\n${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const estraiLinks = (testo) => {
    if (!testo) return [];
    return testo
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.startsWith('http'));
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
    const listaImmagini = estraiLinks(form.immagini);
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Dettaglio Modello</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Codice: <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong></p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna al catalogo</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Nome Modello</label>
            <div style={inputReadOnlyStyle}><strong>{form.nome}</strong></div>
          </div>
          <div>
            <label style={labelStyle}>Prezzo Indicativo (Euro)</label>
            <div style={inputReadOnlyStyle}>{form.prezzo ? `Euro ${form.prezzo}` : '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione</label>
            <div style={{ ...inputReadOnlyStyle, minHeight: '60px', whiteSpace: 'pre-wrap' }}>{form.descrizione || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Misure Disponibili</label>
            <div style={inputReadOnlyStyle}>{form.misure || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Tessuti Disponibili</label>
            <div style={inputReadOnlyStyle}>{form.tessuti || '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Colori Disponibili</label>
            <div style={inputReadOnlyStyle}>{form.colori || '-'}</div>
          </div>
        </div>

        {listaImmagini.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <label style={labelStyle}>Galleria Immagini ({listaImmagini.length})</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginTop: '0.5rem' }}>
              {listaImmagini.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`${form.nome} ${i + 1}`}
                  style={{ width: '100%', height: '140px', objectFit: 'cover', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
          <button onClick={() => setModalita('form')} style={buttonStyle}>Modifica</button>
          <button onClick={() => handleInviaModelloWhatsApp(form)} style={buttonSecondaryStyle}>Invia WhatsApp</button>
          <button onClick={() => handleElimina(form.id)} style={buttonDangerStyle}>Elimina</button>
        </div>
      </div>
    );
  }

  // MODALITA FORM (Creazione / Modifica)
  if (modalita === 'form') {
    const anteprimaLinks = estraiLinks(form.immagini);
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
              {prodottoCorrente ? 'Modifica modello' : 'Nuovo modello'}
            </h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Codice: <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong></p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna al catalogo</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>Codice Modello</label>
            <input type="text" name="id" value={form.id} onChange={handleChange} disabled={!!prodottoCorrente} style={prodottoCorrente ? inputReadOnlyStyle : inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Prezzo Indicativo (Euro)</label>
            <input type="text" name="prezzo" value={form.prezzo} onChange={handleChange} placeholder="Es. 1.850" style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Nome Modello *</label>
            <input type="text" name="nome" value={form.nome} onChange={handleChange} placeholder="Es. Divano Angolare Firenze" style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione</label>
            <textarea name="descrizione" value={form.descrizione} onChange={handleChange} rows="4" placeholder="Caratteristiche strutturali, imbottitura, comfort..." style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div>
            <label style={labelStyle}>Misure Disponibili</label>
            <input type="text" name="misure" value={form.misure} onChange={handleChange} placeholder="Es. L 280 x P 165 x H 85 cm" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Tessuti Disponibili (separati da virgola)</label>
            <input type="text" name="tessuti" value={form.tessuti} onChange={handleChange} placeholder="Es. Velluto antimacchia, Lino, Pelle" style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Colori Disponibili (separati da virgola)</label>
            <input type="text" name="colori" value={form.colori} onChange={handleChange} placeholder="Es. Tortora, Grigio Perla, Antracite" style={inputStyle} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>Link Immagini (uno per riga)</label>
              <a
                href="https://it.imgbb.com"
                target="_blank"
                rel="noreferrer"
                style={{
                  padding: '0.35rem 0.8rem',
                  background: '#111',
                  color: '#fff',
                  textDecoration: 'none',
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  borderRadius: '3px'
                }}
              >
                Apri sito caricamento foto (ImgBB)
              </a>
            </div>

            <textarea
              name="immagini"
              value={form.immagini}
              onChange={handleChange}
              rows="4"
              placeholder="https://i.ibb.co/esempio/divano1.jpg&#10;https://i.ibb.co/esempio/divano2.jpg"
              style={{ ...inputStyle, fontFamily: 'monospace', fontSize: '0.85rem', resize: 'vertical' }}
            />

            <div style={{ marginTop: '0.7rem', padding: '0.9rem 1rem', background: '#f8f8f8', borderLeft: '3px solid #111', fontSize: '0.82rem', color: '#444', lineHeight: '1.6' }}>
              <strong style={{ display: 'block', textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.08em', color: '#111', marginBottom: '0.3rem' }}>
                Guida rapida per inserire le foto:
              </strong>
              <div><strong>1.</strong> Clicca sul pulsante <strong>"Apri sito caricamento foto (ImgBB)"</strong> qui sopra.</div>
              <div><strong>2.</strong> Carica una o più foto del divano dal tuo computer o smartphone.</div>
              <div><strong>3.</strong> Nel menu "Codici da incorporare", seleziona <strong>"Link diretti"</strong> e copia il link (che inizia con <code style={{ background: '#eee', padding: '0 4px' }}>https://i.ibb.co/...</code>).</div>
              <div><strong>4.</strong> Torna in questa app e incolla il link (o più link, uno per riga) nel riquadro qui sopra.</div>
            </div>

            {anteprimaLinks.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#666' }}>
                  Anteprima foto collegate ({anteprimaLinks.length}):
                </span>
                <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                  {anteprimaLinks.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt={`Anteprima ${idx + 1}`}
                      style={{ width: '90px', height: '70px', objectFit: 'cover', border: '1px solid #ccc', borderRadius: '3px' }}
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

        <div style={{ display: 'flex', gap: '0.5rem' }}>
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
            {prodottiFiltrati.length} {prodottiFiltrati.length === 1 ? 'modello' : 'modelli'} in catalogo
          </p>
        </div>
        <div>
          <button onClick={handleInviaCatalogoWhatsApp} style={buttonSecondaryStyle}>Invia Vetrina WhatsApp</button>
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
          <p style={{ fontSize: '0.85rem', color: '#666', margin: '0 0 0.6rem 0' }}>Inquadra per aprire subito il catalogo pubblico su smartphone (https://sofa-crm.pages.dev/vetrina).</p>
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
                const imgs = estraiLinks(p.immagini);
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.6rem 0.8rem', width: '70px' }}>
                      {imgs.length > 0 ? (
                        <img src={imgs[0]} alt={p.nome} style={{ width: '56px', height: '42px', objectFit: 'cover', borderRadius: '3px', border: '1px solid #ddd' }} />
                      ) : (
                        <div style={{ width: '56px', height: '42px', background: '#f5f5f5', border: '1px solid #eee', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: '#aaa' }}>
                          No foto
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{p.id}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.95rem', fontWeight: '500' }}>{p.nome}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', color: '#555' }}>{p.misure || '-'}</td>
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
