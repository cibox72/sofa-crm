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

    const body = {
      id: form.id,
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
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const linkVetrina = 'https://sofa-crm.pages.dev/vetrina';
    const testo = `Gentile Cliente,\n\nLa invitiamo a scoprire la collezione completa di ${nomeNegozio} nella nostra vetrina digitale:\n${linkVetrina}\n\nRestiamo a Sua disposizione per qualsiasi informazione o preventivo su misura.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const handleInviaModelloWhatsApp = (prodotto) => {
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const linkVetrina = 'https://sofa-crm.pages.dev/vetrina';
    const testo = `Gentile Cliente,\n\nLe presentiamo il modello "${prodotto.nome}" (Cod. ${prodotto.id}) di ${nomeNegozio}.\n\nPuò consultare la scheda e le immagini nella nostra vetrina online:\n${linkVetrina}\n\nRestiamo a Sua disposizione per personalizzazioni su misure, tessuti e colori.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const estraiImmagini = (testoImmagini) => {
    if (!testoImmagini) return [];
    return testoImmagini
      .split('\n')
      .map(url => url.trim())
      .filter(url => url.startsWith('http'));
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
    const listaFoto = estraiImmagini(form.immagini);
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>{form.nome}</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Codice modello: <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong></p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna al catalogo</button>
        </div>

        {listaFoto.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {listaFoto.map((url, idx) => (
              <div key={idx} style={{ border: '1px solid #e0e0e0', padding: '0.4rem', background: '#fff' }}>
                <img src={url} alt={`${form.nome} ${idx + 1}`} style={{ width: '100%', height: '180px', objectFit: 'cover', display: 'block' }} />
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione</label>
            <div style={{ ...inputReadOnlyStyle, minHeight: '70px', whiteSpace: 'pre-wrap' }}>{form.descrizione || '-'}</div>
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

  // MODALITA FORM (Nuovo / Modifica)
  if (modalita === 'form') {
    const anteprimaFoto = estraiImmagini(form.immagini);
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
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Nome modello *</label>
            <input type="text" name="nome" value={form.nome} onChange={handleChange} placeholder="Es. Divano Modello Milano" style={inputStyle} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione dettagliata</label>
            <textarea name="descrizione" value={form.descrizione} onChange={handleChange} rows="4" placeholder="Struttura in legno massello, imbottitura in poliuretano espanso..." style={{ ...inputStyle, resize: 'vertical' }} />
          </div>

          <div>
            <label style={labelStyle}>Misure</label>
            <input type="text" name="misure" value={form.misure} onChange={handleChange} placeholder="Es. L 240 x P 95 x H 85 cm" style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle}>Prezzo indicativo (Euro)</label>
            <input type="text" name="prezzo" value={form.prezzo} onChange={handleChange} placeholder="Es. 1.850,00" style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle}>Tessuti (separati da virgola)</label>
            <input type="text" name="tessuti" value={form.tessuti} onChange={handleChange} placeholder="Es. Velluto, Lino, Microfibra, Pelle" style={inputStyle} />
          </div>

          <div>
            <label style={labelStyle}>Colori (separati da virgola)</label>
            <input type="text" name="colori" value={form.colori} onChange={handleChange} placeholder="Es. Tortora, Grigio Perla, Antracite" style={inputStyle} />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>Link immagini (uno per riga)</label>
              <a
                href="https://it.imgbb.com"
                target="_blank"
                rel="noreferrer"
                style={{
                  padding: '0.35rem 0.75rem',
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
              placeholder={"https://i.ibb.co/esempio1/foto1.jpg\nhttps://i.ibb.co/esempio2/foto2.jpg"}
              style={{ ...inputStyle, fontFamily: 'monospace', fontSize: '0.82rem', resize: 'vertical' }}
            />

            <div style={{ marginTop: '0.7rem', padding: '0.9rem 1rem', background: '#f8f8f8', borderLeft: '3px solid #111', fontSize: '0.82rem', color: '#333', lineHeight: '1.6' }}>
              <strong style={{ display: 'block', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.72rem', marginBottom: '0.3rem', color: '#111' }}>
                Guida rapida per caricare le foto:
              </strong>
              <div><strong>1.</strong> Clicca sul pulsante <strong>"Apri sito caricamento foto (ImgBB)"</strong> qui sopra.</div>
              <div><strong>2.</strong> Premi <em>"Inizia a caricare"</em> e seleziona una o più foto dal tuo dispositivo.</div>
              <div><strong>3.</strong> Dopo il caricamento, nel menu a tendina <em>"Codici da incorporare"</em> seleziona <strong>"Link diretti"</strong> (iniziano con <code>https://i.ibb.co/...</code>) e copiali.</div>
              <div><strong>4.</strong> Torna in questa pagina e incolla il link (o i link, uno per riga) nel riquadro qui sopra.</div>
            </div>

            {anteprimaFoto.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <span style={{ display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#666', marginBottom: '0.5rem' }}>
                  Anteprima immagini collegate ({anteprimaFoto.length}):
                </span>
                <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                  {anteprimaFoto.map((url, idx) => (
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
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <a
            href="/vetrina"
            target="_blank"
            rel="noreferrer"
            style={{ ...buttonSecondaryStyle, textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
          >
            Apri Vetrina Pubblica
          </a>
          <button onClick={handleInviaCatalogoWhatsApp} style={buttonSecondaryStyle}>Invia Catalogo WhatsApp</button>
          <button onClick={handleNuovo} style={buttonStyle}>Nuovo prodotto</button>
        </div>
      </div>

      {/* RIQUADRO QR CODE VETRINA */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1rem 1.2rem', border: '1px solid #e0e0e0', background: '#fafafa', marginBottom: '1.8rem', borderRadius: '4px', flexWrap: 'wrap' }}>
        <img
          src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent('https://sofa-crm.pages.dev/vetrina')}`}
          alt="QR Code Vetrina Online"
          style={{ width: '96px', height: '96px', border: '1px solid #ddd', background: '#fff', padding: '4px' }}
        />
        <div style={{ flex: 1, minWidth: '220px' }}>
          <strong style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem', color: '#111' }}>
            QR Code Vetrina Online
          </strong>
          <p style={{ fontSize: '0.85rem', color: '#555', margin: '0 0 0.7rem 0' }}>
            Inquadrando questo codice con lo smartphone si apre direttamente la vetrina digitale di Piero Di Simone Salotti.
          </p>
          <a
            href={`https://api.qrserver.com/v1/create-qr-code/?size=800x800&data=${encodeURIComponent('https://sofa-crm.pages.dev/vetrina')}`}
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
          placeholder="Cerca per codice, nome modello o descrizione..."
          style={{ width: '100%', maxWidth: '400px', padding: '0.7rem', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '0.9rem' }}
        />
      </div>

      {prodottiFiltrati.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
          Nessun prodotto in catalogo. Clicca "Nuovo prodotto" per aggiungere il primo modello.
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
                const foto = estraiImmagini(p.immagini);
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.6rem 0.8rem', width: '70px' }}>
                      {foto.length > 0 ? (
                        <img src={foto[0]} alt={p.nome} style={{ width: '56px', height: '42px', objectFit: 'cover', border: '1px solid #ddd', display: 'block' }} />
                      ) : (
                        <div style={{ width: '56px', height: '42px', background: '#f5f5f5', border: '1px solid #e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: '#999' }}>
                          No foto
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace' }}>{p.id}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{p.nome}</td>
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
