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
    const progressivo = (prodotti.length + 1).toString().padStart(3, '0');
    return `DIV-${progressivo}`;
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

    const body = {
      id: form.id || generaCodice(),
      nome: form.nome,
      descrizione: form.descrizione,
      tessuti: form.tessuti,
      colori: form.colori,
      misure: form.misure,
      immagini: form.immagini,
      prezzo: form.prezzo
    };

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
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
    const indirizzo = negozio.indirizzo ? `${negozio.indirizzo}, ${negozio.citta || ''}`.trim() : 'Via Cimabue 13, Canicatti (AG)';
    const testo = `Gentile Cliente,\n\nLa invitiamo a scoprire la nuova collezione artigianale di ${nomeNegozio} direttamente nella nostra vetrina digitale:\nhttps://sofa-crm.pages.dev/vetrina\n\nRestiamo a Sua completa disposizione per informazioni e appuntamenti in showroom.\n\nCordiali saluti,\n${nomeNegozio}\n${indirizzo}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const handleInviaModelloWhatsApp = (prodotto) => {
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const indirizzo = negozio.indirizzo ? `${negozio.indirizzo}, ${negozio.citta || ''}`.trim() : 'Via Cimabue 13, Canicatti (AG)';
    const testo = `Gentile Cliente,\n\nLe presentiamo il modello "${prodotto.nome}" (${prodotto.id}) di ${nomeNegozio}.\n\nPuo vederlo nella nostra vetrina online:\nhttps://sofa-crm.pages.dev/vetrina\n\nCordiali saluti,\n${nomeNegozio}\n${indirizzo}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const estraiListaImmagini = (testo) => {
    if (!testo) return [];
    return testo
      .split(/[\n,]+/)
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

  if (modalita === 'vista') {
    const listaFoto = estraiListaImmagini(form.immagini);
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Scheda Modello</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Codice <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong></p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna al catalogo</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Nome Modello</label>
            <div style={inputReadOnlyStyle}><strong>{form.nome}</strong></div>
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
            <label style={labelStyle}>Prezzo Indicativo (Euro)</label>
            <div style={inputReadOnlyStyle}>{form.prezzo ? `Euro ${form.prezzo}` : '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Tessuti Disponibili</label>
            <div style={inputReadOnlyStyle}>{form.tessuti || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Colori Disponibili</label>
            <div style={inputReadOnlyStyle}>{form.colori || '-'}</div>
          </div>
        </div>

        {listaFoto.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <label style={labelStyle}>Galleria Fotografica</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
              {listaFoto.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={form.nome}
                  style={{ width: '100%', height: '140px', objectFit: 'cover', border: '1px solid #e0e0e0', borderRadius: '4px' }}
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

  if (modalita === 'form') {
    const listaAnteprima = estraiListaImmagini(form.immagini);
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
              {prodottoCorrente ? 'Modifica modello' : 'Nuovo modello'}
            </h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Codice <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong></p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna al catalogo</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Nome modello *</label>
            <input type="text" name="nome" value={form.nome} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione</label>
            <textarea name="descrizione" value={form.descrizione} onChange={handleChange} rows="4" style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div>
            <label style={labelStyle}>Misure</label>
            <input type="text" name="misure" value={form.misure} onChange={handleChange} style={inputStyle} placeholder="es. L 280 x P 100 x H 85 cm" />
          </div>
          <div>
            <label style={labelStyle}>Prezzo indicativo (Euro)</label>
            <input type="text" name="prezzo" value={form.prezzo} onChange={handleChange} style={inputStyle} placeholder="es. 2.400" />
          </div>
          <div>
            <label style={labelStyle}>Tessuti disponibili</label>
            <input type="text" name="tessuti" value={form.tessuti} onChange={handleChange} style={inputStyle} placeholder="Velluto, Cotone, Lino" />
          </div>
          <div>
            <label style={labelStyle}>Colori disponibili</label>
            <input type="text" name="colori" value={form.colori} onChange={handleChange} style={inputStyle} placeholder="Tortora, Bianco, Antracite" />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>Link immagini (uno per riga)</label>
              <a
                href="https://postimages.org/"
                target="_blank"
                rel="noreferrer"
                style={{
                  padding: '0.45rem 0.9rem',
                  background: '#111',
                  color: '#fff',
                  textDecoration: 'none',
                  borderRadius: '4px',
                  fontSize: '0.72rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em'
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
              style={{ ...inputStyle, resize: 'vertical', fontFamily: 'monospace', fontSize: '0.85rem' }}
            />

            <div style={{ marginTop: '0.8rem', padding: '1rem', background: '#f8f8f8', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '0.85rem', color: '#333' }}>
              <strong style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.5rem', color: '#111' }}>
                Guida rapida per inserire le foto
              </strong>
              <ol style={{ margin: 0, paddingLeft: '1.2rem', lineHeight: '1.6' }}>
                <li>Clicca sul pulsante nero <strong>"Apri sito caricamento foto (Postimages)"</strong> qui sopra.</li>
                <li>Carica una o piu immagini del modello dal tuo computer o telefono.</li>
                <li>Copia il <strong>"Link diretto"</strong> generato dal sito (deve iniziare con <code>https://</code> e finire con <code>.jpg</code> o <code>.png</code>).</li>
                <li>Torna in questa app e incolla il link (o piu link, uno per riga) nel riquadro qui sopra.</li>
              </ol>
            </div>

            {listaAnteprima.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <span style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#666', marginBottom: '0.5rem' }}>
                  Anteprima foto collegate ({listaAnteprima.length})
                </span>
                <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                  {listaAnteprima.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt={`Anteprima ${idx + 1}`}
                      style={{ width: '110px', height: '85px', objectFit: 'cover', border: '1px solid #ccc', borderRadius: '4px' }}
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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Catalogo Prodotti</h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            {prodottiFiltrati.length} {prodottiFiltrati.length === 1 ? 'modello' : 'modelli'}
          </p>
        </div>
        <div>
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
                const foto = estraiListaImmagini(p.immagini);
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.8rem', width: '70px' }}>
                      {foto[0] ? (
                        <img src={foto[0]} alt={p.nome} style={{ width: '55px', height: '42px', objectFit: 'cover', borderRadius: '3px', border: '1px solid #ddd' }} />
                      ) : (
                        <div style={{ width: '55px', height: '42px', background: '#f4f4f4', borderRadius: '3px' }} />
                      )}
                    </td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{p.id}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{p.nome}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', color: '#666' }}>{p.misure || '-'}</td>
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
