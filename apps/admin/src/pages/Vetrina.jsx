import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Vetrina() {
  const [prodotti, setProdotti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [prodottoSelezionato, setProdottoSelezionato] = useState(null);
  const [fotoAttiva, setFotoAttiva] = useState(0);
  const [ricerca, setRicerca] = useState('');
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
      .catch(() => setLoading(false));
  }, []);

  const parseImmagini = (imgStr) => {
    if (!imgStr) return [];
    return imgStr.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  };

  const prodottiFiltrati = prodotti.filter(p => {
    if (!ricerca.trim()) return true;
    const q = ricerca.toLowerCase();
    return (
      (p.nome || '').toLowerCase().includes(q) ||
      (p.descrizione || '').toLowerCase().includes(q) ||
      (p.tessuti || '').toLowerCase().includes(q)
    );
  });

  const handleRichiediInfoWhatsApp = (prodotto) => {
    const numero = negozio.telefono || '';
    const numeroPulito = numero.replace(/[^0-9]/g, '');
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const testo = `Buongiorno ${nomeNegozio}, vorrei ricevere maggiori informazioni e un preventivo per il modello "${prodotto.nome}" (${prodotto.id}).`;
    if (numeroPulito) {
      window.open(`https://wa.me/${numeroPulito}?text=${encodeURIComponent(testo)}`, '_blank');
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(testo)}`, '_blank');
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Georgia, serif', color: '#666' }}>
        Caricamento collezione...
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#fff', color: '#111', fontFamily: "'Helvetica Neue', Arial, sans-serif" }}>
      <header style={{ borderBottom: '1px solid #e5e5e5', padding: '2rem 1.5rem', textAlign: 'center' }}>
        {negozio.logo && (
          <img
            src={negozio.logo}
            alt={negozio.nome_azienda || 'Logo'}
            style={{ maxHeight: '75px', maxWidth: '200px', objectFit: 'contain', marginBottom: '1rem' }}
          />
        )}
        <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '2rem', fontWeight: 'normal', letterSpacing: '0.12em', textTransform: 'uppercase', margin: '0 0 0.4rem 0' }}>
          {negozio.nome_azienda || 'Piero Di Simone Salotti'}
        </h1>
        <p style={{ fontSize: '0.85rem', color: '#666', letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>
          Collezione Artigianale
        </p>
      </header>

      <main style={{ maxWidth: '1140px', margin: '0 auto', padding: '2.5rem 1.5rem' }}>
        <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <input
            type="text"
            value={ricerca}
            onChange={(e) => setRicerca(e.target.value)}
            placeholder="Cerca un modello, tessuto o stile..."
            style={{
              width: '100%',
              maxWidth: '460px',
              padding: '0.8rem 1rem',
              border: '1px solid #ccc',
              borderRadius: '2px',
              fontSize: '0.95rem',
              outline: 'none'
            }}
          />
        </div>

        {prodottiFiltrati.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', color: '#888', border: '1px dashed #ddd' }}>
            Nessun modello disponibile al momento.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2.5rem' }}>
            {prodottiFiltrati.map(p => {
              const imgs = parseImmagini(p.immagini);
              return (
                <div
                  key={p.id}
                  onClick={() => { setProdottoSelezionato(p); setFotoAttiva(0); }}
                  style={{ border: '1px solid #eee', cursor: 'pointer', transition: 'border-color 0.2s' }}
                >
                  <div style={{ width: '100%', height: '240px', background: '#f8f8f8', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {imgs.length > 0 ? (
                      <img
                        src={imgs[0]}
                        alt={p.nome}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <span style={{ color: '#aaa', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Immagine non disponibile</span>
                    )}
                  </div>
                  <div style={{ padding: '1.4rem' }}>
                    <span style={{ fontSize: '0.7rem', color: '#888', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{p.id}</span>
                    <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.35rem', fontWeight: 'normal', margin: '0.3rem 0 0.7rem 0' }}>{p.nome}</h3>
                    {p.misure && (
                      <p style={{ fontSize: '0.85rem', color: '#555', margin: '0 0 0.8rem 0' }}>Misure: {p.misure}</p>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0f0f0', paddingTop: '0.9rem', marginTop: '0.5rem' }}>
                      <span style={{ fontSize: '0.95rem', fontWeight: '500' }}>
                        {p.prezzo ? `Euro ${p.prezzo}` : 'Su richiesta'}
                      </span>
                      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid #111', paddingBottom: '2px' }}>
                        Scopri modello
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {prodottoSelezionato && (() => {
        const imgs = parseImmagini(prodottoSelezionato.immagini);
        return (
          <div
            onClick={() => setProdottoSelezionato(null)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0,0,0,0.75)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
              zIndex: 1000
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#fff',
                maxWidth: '860px',
                width: '100%',
                maxHeight: '90vh',
                overflowY: 'auto',
                padding: '2rem',
                position: 'relative'
              }}
            >
              <button
                onClick={() => setProdottoSelezionato(null)}
                style={{
                  position: 'absolute',
                  top: '1.2rem',
                  right: '1.2rem',
                  background: '#111',
                  color: '#fff',
                  border: 'none',
                  padding: '0.4rem 0.8rem',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em'
                }}
              >
                Chiudi
              </button>

              <span style={{ fontSize: '0.75rem', color: '#888', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{prodottoSelezionato.id}</span>
              <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '1.8rem', fontWeight: 'normal', margin: '0.3rem 0 1.2rem 0' }}>
                {prodottoSelezionato.nome}
              </h2>

              {imgs.length > 0 && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ width: '100%', height: '380px', background: '#f8f8f8', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.8rem' }}>
                    <img
                      src={imgs[fotoAttiva] || imgs[0]}
                      alt={prodottoSelezionato.nome}
                      style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                    />
                  </div>
                  {imgs.length > 1 && (
                    <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto' }}>
                      {imgs.map((url, idx) => (
                        <img
                          key={idx}
                          src={url}
                          alt={`Vista ${idx + 1}`}
                          onClick={() => setFotoAttiva(idx)}
                          style={{
                            width: '70px',
                            height: '55px',
                            objectFit: 'cover',
                            cursor: 'pointer',
                            border: fotoAttiva === idx ? '2px solid #111' : '1px solid #ddd'
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              <p style={{ lineHeight: 1.6, color: '#333', marginBottom: '1.5rem', whiteSpace: 'pre-wrap' }}>
                {prodottoSelezionato.descrizione || 'Modello artigianale personalizzabile su misura.'}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', borderTop: '1px solid #eee', borderBottom: '1px solid #eee', padding: '1rem 0', marginBottom: '1.5rem' }}>
                <div>
                  <strong style={{ display: 'block', fontSize: '0.7rem', textTransform: 'uppercase', color: '#888', letterSpacing: '0.08em' }}>Misure</strong>
                  <span>{prodottoSelezionato.misure || 'Su misura'}</span>
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: '0.7rem', textTransform: 'uppercase', color: '#888', letterSpacing: '0.08em' }}>Prezzo indicativo</strong>
                  <span>{prodottoSelezionato.prezzo ? `Euro ${prodottoSelezionato.prezzo}` : 'Su richiesta'}</span>
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: '0.7rem', textTransform: 'uppercase', color: '#888', letterSpacing: '0.08em' }}>Rivestimenti</strong>
                  <span>{prodottoSelezionato.tessuti || 'Tessuto, Pelle, Microfibra'}</span>
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: '0.7rem', textTransform: 'uppercase', color: '#888', letterSpacing: '0.08em' }}>Colori disponibili</strong>
                  <span>{prodottoSelezionato.colori || 'Ampia gamma campionario'}</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <p style={{ fontSize: '0.85rem', color: '#555', margin: 0 }}>
                    Per informazioni e preventivi personalizzati:
                  </p>
                  <p style={{ fontSize: '0.85rem', color: '#111', fontWeight: '500', margin: '0.2rem 0 0 0' }}>
                    {negozio.indirizzo || 'Via Cimabue 13, Canicatti (AG)'} {negozio.telefono ? `— Tel: ${negozio.telefono}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => handleRichiediInfoWhatsApp(prodottoSelezionato)}
                  style={{
                    padding: '0.8rem 1.5rem',
                    background: '#111',
                    color: '#fff',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em'
                  }}
                >
                  Contatta su WhatsApp
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      <footer style={{ borderTop: '1px solid #e5e5e5', padding: '2rem 1.5rem', textAlign: 'center', fontSize: '0.8rem', color: '#777', marginTop: '3rem' }}>
        <p style={{ margin: '0 0 0.3rem 0', color: '#111', fontWeight: '500' }}>{negozio.nome_azienda || 'Piero Di Simone Salotti'}</p>
        <p style={{ margin: 0 }}>
          {negozio.indirizzo ? `${negozio.indirizzo}, ${negozio.citta || ''}` : 'Via Cimabue 13, Canicatti (AG)'}
          {negozio.telefono ? ` • Tel: ${negozio.telefono}` : ''}
          {negozio.p_iva ? ` • P.IVA ${negozio.p_iva}` : ''}
        </p>
      </footer>
    </div>
  );
}

export default Vetrina;
