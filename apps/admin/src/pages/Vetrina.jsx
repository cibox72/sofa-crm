import React, { useState, useEffect } from 'react';

const API_URL = 'https://workers.dev';

function Vetrina() {
  const [prodotti, setProdotti] = useState([]);
  const [prodottoSelezionato, setProdottoSelezionato] = useState(null);
  const [fotoCorrente, setFotoCorrente] = useState(0);
  const [negozio, setNegozio] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
        console.error('Errore caricamento:', err);
        setLoading(false);
      });
  }, []);

  const handleSelezionaProdotto = (prodotto) => {
    setProdottoSelezionato(prodotto);
    setFotoCorrente(0);
    window.scrollTo(0, 0);
  };

  const handleTornaIndietro = () => {
    setProdottoSelezionato(null);
    setFotoCorrente(0);
  };

  const handleFotoPrecedente = () => {
    const foto = prodottoSelezionato.immagini.split('\n').filter(u => u.trim());
    setFotoCorrente((prev) => (prev > 0 ? prev - 1 : foto.length - 1));
  };

  const handleFotoSuccessiva = () => {
    const foto = prodottoSelezionato.immagini.split('\n').filter(u => u.trim());
    setFotoCorrente((prev) => (prev < foto.length - 1 ? prev + 1 : 0));
  };

  const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
  const indirizzoNegozio = negozio.indirizzo
    ? `${negozio.indirizzo}, ${negozio.cap || ''} ${negozio.citta || ''} ${negozio.provincia || ''}`.replace(/\s+/g, ' ').trim()
    : 'Via Cimabue 13, Canicatti (AG)';

  const foto = prodottoSelezionato
    ? (prodottoSelezionato.immagini || '').split('\n').filter(u => u.trim())
    : [];

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#fff' }}>
        <p style={{ fontFamily: 'serif', fontSize: '1.2rem', color: '#666' }}>Caricamento catalogo...</p>
      </div>
    );
  }

  // VISTA DETTAGLIO PRODOTTO
  if (prodottoSelezionato) {
    return (
      <div style={{ minHeight: '100vh', background: '#fff' }}>
        <header style={{ borderBottom: '1px solid #e5e5e5', padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <button
            onClick={handleTornaIndietro}
            style={{
              background: '#fff',
              color: '#111',
              border: '1px solid #111',
              padding: '0.5rem 1.2rem',
              cursor: 'pointer',
              fontSize: '0.8rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em'
            }}
          >
            Torna al catalogo
          </button>
          <span style={{ fontFamily: 'serif', fontSize: '1.1rem', color: '#111' }}>{nomeNegozio}</span>
        </header>

        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '3rem 2rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem' }}>
            {/* GALLERIA FOTO CON PROPORZIONI PRESERVATE */}
            <div>
              <div style={{
                position: 'relative',
                background: '#f8f8f8',
                border: '1px solid #eee',
                aspectRatio: '4 / 3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
                padding: '1rem'
              }}>
                {foto.length > 0 ? (
                  <img
                    src={foto[fotoCorrente]}
                    alt={`${prodottoSelezionato.nome} - foto ${fotoCorrente + 1}`}
                    style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', objectFit: 'contain' }}
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                ) : (
                  <p style={{ color: '#999' }}>Nessuna immagine disponibile</p>
                )}
                {foto.length > 1 && (
                  <>
                    <button
                      onClick={handleFotoPrecedente}
                      style={{
                        position: 'absolute',
                        left: '0.8rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: '#fff',
                        border: '1px solid #111',
                        width: '38px',
                        height: '38px',
                        cursor: 'pointer',
                        fontSize: '1.2rem'
                      }}
                    >
                      ‹
                    </button>
                    <button
                      onClick={handleFotoSuccessiva}
                      style={{
                        position: 'absolute',
                        right: '0.8rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: '#fff',
                        border: '1px solid #111',
                        width: '38px',
                        height: '38px',
                        cursor: 'pointer',
                        fontSize: '1.2rem'
                      }}
                    >
                      ›
                    </button>
                  </>
                )}
              </div>

              {/* MINIATURE CLICCABILI */}
              {foto.length > 1 && (
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                  {foto.map((urlFoto, i) => (
                    <div
                      key={i}
                      onClick={() => setFotoCorrente(i)}
                      style={{
                        width: '64px',
                        height: '64px',
                        background: '#f8f8f8',
                        border: i === fotoCorrente ? '2px solid #111' : '1px solid #ddd',
                        padding: '0.2rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <img
                        src={urlFoto}
                        alt={`Miniatura ${i + 1}`}
                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* DETTAGLI PRODOTTO */}
            <div>
              <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#888', marginBottom: '0.5rem' }}>
                {prodottoSelezionato.id}
              </p>
              <h1 style={{ fontFamily: 'serif', fontSize: '2.4rem', marginBottom: '1.5rem', fontWeight: '400' }}>
                {prodottoSelezionato.nome}
              </h1>

              {prodottoSelezionato.prezzo && (
                <p style={{ fontSize: '1.5rem', marginBottom: '2rem', fontWeight: '300' }}>
                  Euro {prodottoSelezionato.prezzo}
                </p>
              )}

              {prodottoSelezionato.descrizione && (
                <div style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '1px solid #eee' }}>
                  <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#888', marginBottom: '0.8rem' }}>
                    Descrizione
                  </p>
                  <p style={{ lineHeight: '1.7', color: '#333', whiteSpace: 'pre-wrap' }}>
                    {prodottoSelezionato.descrizione}
                  </p>
                </div>
              )}

              {prodottoSelezionato.misure && (
                <div style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '1px solid #eee' }}>
                  <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#888', marginBottom: '0.8rem' }}>
                    Misure
                  </p>
                  <p style={{ fontSize: '1.05rem', color: '#111' }}>
                    {prodottoSelezionato.misure}
                  </p>
                </div>
              )}

              {prodottoSelezionato.tessuti && (
                <div style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '1px solid #eee' }}>
                  <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#888', marginBottom: '0.8rem' }}>
                    Tessuti disponibili
                  </p>
                  <p style={{ fontSize: '1.05rem', color: '#111' }}>
                    {prodottoSelezionato.tessuti}
                  </p>
                </div>
              )}

              {prodottoSelezionato.colori && (
                <div style={{ marginBottom: '2rem' }}>
                  <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#888', marginBottom: '0.8rem' }}>
                    Colori disponibili
                  </p>
                  <p style={{ fontSize: '1.05rem', color: '#111' }}>
                    {prodottoSelezionato.colori}
                  </p>
                </div>
              )}

              <div style={{ marginTop: '3rem', padding: '1.5rem', background: '#f8f8f8', border: '1px solid #e5e5e5' }}>
                <p style={{ fontSize: '0.85rem', color: '#555', marginBottom: '0.5rem' }}>
                  Per informazioni e preventivi personalizzati:
