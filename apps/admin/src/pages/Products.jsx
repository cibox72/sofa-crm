import React, { useState, useEffect } from 'react';

const API_BASE = '/api/admin';
const AUTH_HEADERS = {
  'Authorization': 'Basic ' + btoa('admin:AcquA')
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '', description: '', dimensions: '', accessories: '', colors: '', price: '', is_published: 0
  });
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/products`, { headers: AUTH_HEADERS });
      if (res.ok) setProducts(await res.json());
    } catch (err) {
      console.error('Errore caricamento prodotti:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editingProduct 
      ? `${API_BASE}/products/${editingProduct.id}`
      : `${API_BASE}/products`;
    const method = editingProduct ? 'PUT' : 'POST';
    
    try {
      const res = await fetch(url, {
        method,
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, price: parseFloat(formData.price) })
      });
      
      if (res.ok) {
        setShowForm(false);
        setEditingProduct(null);
        resetForm();
        fetchProducts();
      }
    } catch (err) {
      console.error('Errore salvataggio:', err);
    }
  };

  const handleEdit = async (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name, description: product.description || '', 
      dimensions: product.dimensions || '', accessories: product.accessories || '', 
      colors: product.colors || '', price: product.price, is_published: product.is_published
    });
    
    // Carica le immagini se esistono
    if (product.id) {
      const res = await fetch(`${API_BASE}/products/${product.id}`, { headers: AUTH_HEADERS });
      if (res.ok) {
        const data = await res.json();
        setImages(data.images || []);
      }
    }
    setShowForm(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !editingProduct) return;

    const formDataImg = new FormData();
    formDataImg.append('image', file);
    formDataImg.append('position', images.length);
    formDataImg.append('is_primary', images.length === 0 ? 'true' : 'false');

    try {
      const res = await fetch(`${API_BASE}/products/${editingProduct.id}/images`, {
        method: 'POST',
        headers: { 'Authorization': AUTH_HEADERS.Authorization },
        body: formDataImg
      });
      if (res.ok) {
        const data = await res.json();
        setImages([...images, { image_url: data.key, position: images.length, is_primary: images.length === 0 }]);
      }
    } catch (err) {
      console.error('Errore upload immagine:', err);
    }
  };

  const handleDeleteImage = async (imageId) => {
    try {
      const res = await fetch(`${API_BASE}/products/${editingProduct.id}/images/${imageId}`, {
        method: 'DELETE',
        headers: AUTH_HEADERS
      });
      if (res.ok) setImages(images.filter(img => img.id !== imageId));
    } catch (err) {
      console.error('Errore eliminazione immagine:', err);
    }
  };

  const togglePublish = async (product) => {
    try {
      await fetch(`${API_BASE}/products/${product.id}`, {
        method: 'PUT',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...product, is_published: product.is_published ? 0 : 1 })
      });
      fetchProducts();
    } catch (err) {
      console.error('Errore aggiornamento stato:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Eliminare questo prodotto?')) {
      try {
        await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE', headers: AUTH_HEADERS });
        fetchProducts();
      } catch (err) {
        console.error('Errore eliminazione:', err);
      }
    }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', dimensions: '', accessories: '', colors: '', price: '', is_published: 0 });
    setImages([]);
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Caricamento...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Catalogo Prodotti</h2>
        <button onClick={() => { setShowForm(true); resetForm(); setEditingProduct(null); }}>
          + Nuovo Prodotto
        </button>
      </div>

      {showForm && (
        <div style={{ background: 'var(--bg-secondary)', padding: '2rem', marginBottom: '2rem', border: '1px solid var(--border-color)' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>{editingProduct ? 'Modifica Prodotto' : 'Nuovo Prodotto'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Nome Prodotto *</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Prezzo (EUR) *</label>
                <input type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Descrizione</label>
                <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows="2" />
              </div>
              <div className="form-group">
                <label>Misure (es. 200x90x85 cm)</label>
                <input type="text" value={formData.dimensions} onChange={e => setFormData({...formData, dimensions: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Colori (separati da virgola)</label>
                <input type="text" value={formData.colors} onChange={e => setFormData({...formData, colors: e.target.value})} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label>Accessori (separati da virgola)</label>
                <input type="text" value={formData.accessories} onChange={e => setFormData({...formData, accessories: e.target.value})} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input 
                  type="checkbox" 
                  id="is_published" 
                  checked={formData.is_published === 1} 
                  onChange={e => setFormData({...formData, is_published: e.target.checked ? 1 : 0})} 
                  style={{ width: 'auto' }}
                />
                <label htmlFor="is_published" style={{ marginBottom: 0 }}>Pubblica nel negozio online</label>
              </div>
            </div>

            {editingProduct && (
              <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                <label style={{ marginBottom: '1rem', display: 'block' }}>Immagini del prodotto</label>
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ marginBottom: '1rem' }} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
                  {images.map(img => (
                    <div key={img.id} style={{ position: 'relative', border: '1px solid var(--border-color)' }}>
                      <img src={img.image_url} alt="" className="img-contain" style={{ height: '150px' }} />
                      <button 
                        type="button" 
                        onClick={() => handleDeleteImage(img.id)}
                        style={{ position: 'absolute', top: '5px', right: '5px', padding: '0.25rem 0.5rem', fontSize: '0.7rem', background: '#d32f2f', border: 'none' }}
                      >
                        X
                      </button>
                      {img.is_primary === 1 && <span style={{ position: 'absolute', bottom: '5px', left: '5px', background: '#111', color: '#fff', padding: '2px 6px', fontSize: '0.7rem' }}>Principale</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button type="submit">{editingProduct ? 'Aggiorna' : 'Salva'}</button>
              <button type="button" className="secondary" onClick={() => setShowForm(false)}>Annulla</button>
            </div>
          </form>
        </div>
      )}

      {products.length === 0 ? (
        <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Nessun prodotto nel catalogo.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
          {products.map(p => (
            <div key={p.id} style={{ border: '1px solid var(--border-color)', padding: '1rem' }}>
              <div style={{ height: '200px', background: 'var(--bg-secondary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Anteprima immagine</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{p.name}</h3>
                <span style={{ 
                  background: p.is_published ? '#111' : '#e5e5e5', 
                  color: p.is_published ? '#fff' : '#555', 
                  padding: '0.25rem 0.5rem', 
                  fontSize: '0.7rem', 
                  textTransform: 'uppercase' 
                }}>
                  {p.is_published ? 'Pubblicato' : 'Bozza'}
                </span>
              </div>
              <p style={{ fontSize: '1.5rem', fontWeight: '600', margin: '0.5rem 0' }}>€ {p.price.toFixed(2)}</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{p.dimensions}</p>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="secondary" onClick={() => handleEdit(p)} style={{ flex: 1, padding: '0.5rem' }}>Modifica</button>
                <button className="secondary" onClick={() => togglePublish(p)} style={{ flex: 1, padding: '0.5rem' }}>
                  {p.is_published ? 'Nascondi' : 'Pubblica'}
                </button>
                <button className="secondary" onClick={() => handleDelete(p.id)} style={{ padding: '0.5rem', color: '#d32f2f', borderColor: '#d32f2f' }}>Elimina</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
