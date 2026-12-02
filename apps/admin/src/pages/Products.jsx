import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Products() {
  const [prodotti, setProdotti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [modalita, setModalita] = useState('lista');
  const [prodottoCorrente, setProdottoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [ricerca, setRicerca] = useState('');
  const [nuovoLinkFoto, setNuovoLinkFoto] = useState('');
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

  const estraiListaImmagini = (testo) => {
    if (!testo) return [];
    return testo
      .split(/\r?\n/)
      .map(r => r.trim())
      .filter(Boolean);
  };

  const isLinkPaginaImgBB = (url) => {
    return /^https?:\/\/(www\.)?ibb\.co\/[^/]+$/i.test(url.trim());
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const handleAggiungiLinkFoto = () => {
    const link = nuovoLinkFoto.trim();
    if (!link) return;
    const attuali = estraiListaImmagini(form.immagini);
    const aggiornati = [...attuali, link].join('\n');
    setForm({ ...form, immagini: aggiornati });
    setNuovoLinkFoto('');
    setMessaggio('');
  };

  const handleRimuoviLinkFoto = (indiceDaRimuovere) => {
    const attuali = estraiListaImmagini(form.immagini);
    const aggiornati = attuali.filter((_, idx) => idx !== indiceDaRimuovere).join('\n');
    setForm({ ...form, immagini: aggiornati });
  };

  const generaCodice = () => {
    const progressivo = (prodotti.length + 1).toString().padStart(3, '0');
    return `DIV-${progressivo}`;
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, id: generaCodice() });
    setProdottoCorrente(null);
    setNuovoLinkFoto('');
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
    setNuovoLinkFoto('');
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

    const righe = estraiListaImmagini(form.immagini);
    const linkErrato = righe.find(r => isLinkPaginaImgBB(r));
    if (linkErrato) {
      setMessaggio('Rimuovi prima il link pagina ImgBB non valido cliccando sul tasto Rimuovi sotto la foto');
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
      immagini: righe.join('\n'),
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
    const testo = `Gentile Cliente,\n\nLa invitiamo a scoprire la collezione completa di ${nomeNegozio} nella nostra vetrina online:\n${linkVetrina}\n\nRestiamo a disposizione per informazioni e preventivi personalizzati.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const handleInviaModelloWhatsApp = (prod) => {
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const linkVetrina = 'https://sofa-crm.pages.dev/vetrina';
    const testo = `Gentile Cliente,\n\nLe presentiamo il modello "${prod.nome}" (${prod.id}) di ${nomeNegozio}.\n${prod.misure ? `Misure: ${prod.misure}\n` : ''}\nPuò vederlo nella nostra vetrina online:\n${linkVetrina}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const prodottiFiltrati = prodotti.filter(p => {
    if (!ricerca.trim()) return true;
    const q = ricerca.toLowerCase();
    return (
      (p.id || '').toLowerCase().includes(q) ||
      (p.nome || '').toLowerCase().includes(q) ||
      (p.tessuti || '').toLowerCase().includes(q)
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
    const listaImg = estraiListaImmagini(form.immagini);
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>{form.nome}</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Codice: <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong></p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna al catalogo</button>
        </div>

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
            <label style={labelStyle}>Prezzo (Euro)</label>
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

        {listaImg.length > 0 && (
          <div style={{ marginBottom: '2rem' }}>
            <label style={labelStyle}>Immagini ({listaImg.length})</label>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {listaImg.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`${form.nome} ${i + 1}`}
                  style={{ width: '160px', height: '120px', objectFit: 'cover', border: '1px solid #ddd', borderRadius: '4px' }}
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
    const listaImg = estraiListaImmagini(form.immagini);
    const haLinkPagina = listaImg.some(url => isLinkPaginaImgBB(url));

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
            <input type="text" name="nome" value={form.nome} onChange={handleChange} style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Descrizione</label>
            <textarea name="descrizione" value={form.descrizione} onChange={handleChange} rows="3" style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div>
            <label style={labelStyle}>Misure</label>
            <input type="text" name="misure" value={form.misure} onChange={handleChange} placeholder="es. L 280 x P 100 x H 88 cm" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Prezzo listino (Euro)</label>
            <input type="text" name="prezzo" value={form.prezzo} onChange={handleChange} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Tessuti disponibili</label>
            <input type="text" name="tessuti" value={form.tessuti} onChange={handleChange} placeholder="es. Velluto, Pelle, Lino" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Colori disponibili</label>
            <input type="text" name="colori" value={form.colori} onChange={handleChange} placeholder="es. Beige, Antracite, Tortora" style={inputStyle} />
          </div>

          <div style={{ gridColumn: '1 / -1', borderTop: '1px solid #eee', paddingTop: '1.2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>Gestione Immagini Modello</label>
              <a
                href="https://it.imgbb.com"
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
                Apri sito caricamento foto (ImgBB)
              </a>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.8rem' }}>
              <input
                type="text"
                value={nuovoLinkFoto}
                onChange={(e) => setNuovoLinkFoto(e.target.value)}
                placeholder="Incolla qui il link immagine (https://i.ibb.co/...)"
                style={inputStyle}
              />
              <button
                type="button"
                onClick={handleAggiungiLinkFoto}
                style={{ ...buttonStyle, whiteSpace: 'nowrap', marginRight: 0 }}
              >
                + Aggiungi foto
              </button>
            </div>

            <div style={{ padding: '0.9rem', background: '#f8f8f8', borderLeft: '3px solid #111', fontSize: '0.82rem', color: '#444', marginBottom: '1rem' }}>
              <strong style={{ display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.75rem' }}>
                Guida rapida inserimento immagini
              </strong>
              <div>1. Clicca sul pulsante <strong>"Apri sito caricamento foto (ImgBB)"</strong> qui sopra.</div>
              <div>2. Carica una o più immagini dal tuo computer o telefono.</div>
              <div>3. Dopo il caricamento, fai <strong>tasto destro sopra l'immagine</strong> e clicca <strong>"Copia indirizzo immagine"</strong> (su smartphone tieni premuto sulla foto e seleziona <em>Copia indirizzo immagine</em>).</div>
              <div>4. Torna qui, incolla il link nella casella qui sopra e clicca <strong>"+ Aggiungi foto"</strong>.</div>
            </div>

            {haLinkPagina && (
              <div style={{ padding: '0.8rem', background: '#fff3e0', border: '1px solid #ffb74d', color: '#e65100', borderRadius: '4px', fontSize: '0.82rem', marginBottom: '1rem' }}>
                <strong>Attenzione:</strong> È presente un link pagina ImgBB non valido (<code>https://ibb.co/...</code>). Clicca sul tasto <strong>Rimuovi</strong> qui sotto per eliminarlo e usa <strong>tasto destro → "Copia indirizzo immagine"</strong>.
              </div>
            )}

            {listaImg.length > 0 && (
              <div>
                <label style={labelStyle}>Anteprima foto ({listaImg.length})</label>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  {listaImg.map((url, i) => {
                    const errato = isLinkPaginaImgBB(url);
                    return (
                      <div key={i} style={{ width: '140px', border: errato ? '1px solid #e65100' : '1px solid #ddd', borderRadius: '4px', padding: '0.5rem', background: '#fff', textAlign: 'center' }}>
                        {errato ? (
                          <div style={{ height: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff3e0', color: '#e65100', fontSize: '0.72rem', padding: '0.4rem', marginBottom: '0.5rem' }}>
                            Link pagina non valido
                          </div>
                        ) : (
                          <img
                            src={url}
                            alt={`Anteprima ${i + 1}`}
                            style={{ width: '100%', height: '90px', objectFit: 'cover', borderRadius: '3px', marginBottom: '0.5rem' }}
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => handleRimuoviLinkFoto(i)}
                          style={{ ...buttonSmallDangerStyle, width: '100%', marginRight: 0 }}
                        >
                          Rimuovi
                        </button>
                      </div>
                    );
                  })}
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
          <button onClick={handleInviaCatalogoWhatsApp} style={buttonSecondaryStyle}>Invia Catalogo WhatsApp</button>
          <a href="/vetrina" target="_blank" rel="noreferrer" style={{ ...buttonSecondaryStyle, textDecoration: 'none', display: 'inline-block' }}>Apri Vetrina</a>
          <button onClick={handleNuovo} style={buttonStyle}>Nuovo prodotto</button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1rem', border: '1px solid #e0e0e0', background: '#fafafa', marginBottom: '1.5rem', borderRadius: '4px', flexWrap: 'wrap' }}>
        <img
          src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent('https://sofa-crm.pages.dev/vetrina')}`}
          alt="QR Code Vetrina"
          style={{ width: '90px', height: '90px', border: '1px solid #ddd', background: '#fff', padding: '4px' }}
        />
        <div>
          <strong style={{ display: 'block', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.3rem' }}>QR Code Vetrina Online</strong>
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
          placeholder="Cerca per codice, nome modello o tessuto..."
          style={{ width: '100%', maxWidth: '400px', padding: '0.7rem', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '0.9rem' }}
        />
      </div>

      {prodottiFiltrati.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
          Nessun prodotto presente. Clicca "Nuovo prodotto" per aggiungere un modello al catalogo.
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
                const imgs = estraiListaImmagini(p.immagini).filter(u => !isLinkPaginaImgBB(u));
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.8rem' }}>
                      {imgs.length > 0 ? (
                        <img src={imgs[0]} alt={p.nome} style={{ width: '56px', height: '42px', objectFit: 'cover', borderRadius: '3px', border: '1px solid #ddd' }} />
                      ) : (
                        <div style={{ width: '56px', height: '42px', background: '#f5f5f5', border: '1px solid #eee', borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: '#aaa' }}>No foto</div>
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
