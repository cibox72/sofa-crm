import React, { useState, useEffect } from 'react';

const API_BASE = '/api/shop';

export default function ShopHome() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE}/products`);
      if (res.ok) setProducts(await res.json());
    } catch (err) {
      console.error('Errore:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="container" style={{ textAlign: 'center', padding: '4rem' }}>Caricamento...</div>;

  return (
    <div>
      <header style={{ textAlign: 'center', padding: '4rem 2rem', borderBottom: '1px solid var(--border-color)' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '3rem', marginBottom: '1rem' }}>I Nostri Divani</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
          Qualità artigianale, design senza tempo.
        </p>
      </header>

      <div className="container">
        {products.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            Nessun prodotto disponibile al momento.
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem', padding: '2rem 0' }}>
            {products.map(p => (
              <article key={p.id} style={{ border: '1px solid var(--border-color)' }}>
                <div style={{ height: '250px', background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                  {p.images && p.images.length > 0 ? (
                    <img 
                      src={p.images[0].image_url} 
                      alt={p.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)' }}>
                      Immagine non disponibile
                    </div>
                  )}
                </div>
                <div style={{ padding: '1.5rem' }}>
                  <h2 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>{p.name}</h2>
                  {p.description && <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{p.description}</p>}
                  {p.dimensions && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Misure: {p.dimensions}</p>}
                  {p.colors && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Colori: {p.colors}</p>}
                  {p.accessories && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Accessori: {p.accessories}</p>}
                  <div style={{ fontSize: '1.5rem', fontWeight: '600', fontFamily: 'var(--font-heading)' }}>
                    € {parseFloat(p.price).toFixed(2)}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <footer style={{ textAlign: 'center', padding: '2rem', borderTop: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
        SofaCRM - Negozio di Divani su Misura
      </footer>
    </div>
  );
}
