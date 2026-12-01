import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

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
        <header style={{ borderBottom: '1px solid #e5e5e5', padding: '1.5rem 2rem' }}>
          <button
            onClick={handleTornaIndietro}
            style={{
              background: 'none',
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
        </header>

        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '3rem 2rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
            <div>
              <div style={{ position: 'relative', background: '#f8f8f8', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                {foto.length > 0 ? (
                  <img
                    src={foto[fotoCorrente]}
                    alt={`${prodottoSelezionato.nome} - foto ${fotoCorrente + 1}`}
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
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
                        left: '1rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: '#fff',
                        border: '1px solid #111',
                        width: '40px',
                        height: '40px',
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
                        right: '1rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: '#fff',
                        border: '1px solid #111',
                        width: '40px',
                        height: '40px',
                        cursor: 'pointer',
                        fontSize: '1.2rem'
                      }}
                    >
                      ›
                    </button>
                  </>
                )}
              </div>
              {foto.length > 1 && (
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                  {foto.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setFotoCorrente(i)}
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        border: 'none',
                        background: i === fotoCorrente ? '#111' : '#ccc',
                        cursor: 'pointer'
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            <div>
              <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#888', marginBottom: '0.5rem' }}>
                {prodottoSelezionato.id}
              </p>
              <h1 style={{ fontFamily: 'serif', fontSize: '2.5rem', marginBottom: '1.5rem', fontWeight: '400' }}>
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
                  <p style={{ lineHeight: '1.7', color: '#333' }}>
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
                  Per informazioni e preventivi:
                </p>
                <p style={{ fontFamily: 'serif', fontSize: '1.1rem', fontWeight: '500' }}>
                  {nomeNegozio}
                </p>
                <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.3rem' }}>
                  {indirizzoNegozio}
                </p>
                {negozio.telefono && (
                  <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.3rem' }}>
                    Tel. {negozio.telefono}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <footer style={{ borderTop: '1px solid #e5e5e5', padding: '2rem', textAlign: 'center', fontSize: '0.85rem', color: '#888' }}>
          © {new Date().getFullYear()} {nomeNegozio} — {indirizzoNegozio}
        </footer>
      </div>
    );
  }

  // VISTA CATALOGO
  return (
    <div style={{ minHeight: '100vh', background: '#fff' }}>
      <header style={{ borderBottom: '1px solid #e5e5e5', padding: '2rem' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', textAlign: 'center' }}>
          <h1 style={{ fontFamily: 'serif', fontSize: '2rem', fontWeight: '400', marginBottom: '0.5rem' }}>
            {nomeNegozio}
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#666', letterSpacing: '0.05em' }}>
            {indirizzoNegozio}
          </p>
        </div>
      </header>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '3rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.5rem', fontWeight: '400', marginBottom: '0.5rem' }}>
            Catalogo Divani
          </h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            {prodotti.length} {prodotti.length === 1 ? 'modello disponibile' : 'modelli disponibili'}
          </p>
        </div>

        {prodotti.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#888', border: '1px dashed #ccc' }}>
            <p style={{ fontFamily: 'serif', fontSize: '1.2rem', marginBottom: '0.5rem' }}>
              Catalogo in aggiornamento
            </p>
            <p style={{ fontSize: '0.9rem' }}>
              Torneremo presto con nuovi modelli.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
            {prodotti.map(prodotto => {
              const fotoProdotto = prodotto.immagini ? prodotto.immagini.split('\n').filter(u => u.trim())[0] : null;
              return (
                <div
                  key={prodotto.id}
                  onClick={() => handleSelezionaProdotto(prodotto)}
                  style={{
                    cursor: 'pointer',
                    border: '1px solid #e5e5e5',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#111'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e5e5e5'; }}
                >
                  <div style={{ aspectRatio: '1', background: '#f8f8f8', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {fotoProdotto ? (
                      <img
                        src={fotoProdotto}
                        alt={prodotto.nome}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    ) : (
                      <p style={{ color: '#999', fontSize: '0.85rem' }}>Nessuna immagine</p>
                    )}
                  </div>
                  <div style={{ padding: '1.5rem' }}>
                    <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#888', marginBottom: '0.3rem' }}>
                      {prodotto.id}
                    </p>
                    <h3 style={{ fontFamily: 'serif', fontSize: '1.2rem', fontWeight: '400', marginBottom: '0.5rem' }}>
                      {prodotto.nome}
                    </h3>
                    {prodotto.misure && (
                      <p style={{ fontSize: '0.85rem', color: '#666' }}>
                        {prodotto.misure}
                      </p>
                    )}
                    {prodotto.prezzo && (
                      <p style={{ fontSize: '1rem', marginTop: '0.8rem', fontWeight: '300' }}>
                        Euro {prodotto.prezzo}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <footer style={{ borderTop: '1px solid #e5e5e5', padding: '2rem', textAlign: 'center', fontSize: '0.85rem', color: '#888' }}>
        © {new Date().getFullYear()} {nomeNegozio} — {indirizzoNegozio}
      </footer>
    </div>
  );
}

export default Vetrina;
