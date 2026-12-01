import React, { useState, useEffect } from 'react';

const API_BASE = '/api/admin';
const AUTH_HEADERS = {
  'Authorization': 'Basic ' + btoa('admin:AcquA'),
  'Content-Type': 'application/json'
};

export default function Settings() {
  const [formData, setFormData] = useState({
    company_name: '',
    logo_url: '',
    address: '',
    phone: '',
    city: '',
    vat_number: ''
  });
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/company`, { headers: AUTH_HEADERS });
      if (res.ok) {
        const data = await res.json();
        setFormData({
          company_name: data.company_name || '',
          logo_url: data.logo_url || '',
          address: data.address || '',
          phone: data.phone || '',
          city: data.city || '',
          vat_number: data.vat_number || ''
        });
      }
    } catch (err) {
      console.error('Errore caricamento impostazioni:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/company`, {
        method: 'PUT',
        headers: AUTH_HEADERS,
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      console.error('Errore salvataggio:', err);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Caricamento...</div>;

  return (
    <div style={{ maxWidth: '800px' }}>
      <h2>Impostazioni Aziendali</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Questi dati appariranno in testa a ogni pagina dei preventivi e dei contratti.
      </p>

      {saved && (
        <div style={{ 
          padding: '1rem', 
          background: '#f0f0f0', 
          border: '1px solid var(--border-color)', 
          marginBottom: '2rem',
          textAlign: 'center'
        }}>
          Impostazioni salvate con successo.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Sezione Logo */}
        <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>Logo Aziendale</h3>
          
          <div className="form-group">
            <label>URL del Logo</label>
            <input 
              type="url" 
              value={formData.logo_url} 
              onChange={e => setFormData({...formData, logo_url: e.target.value})} 
              placeholder="https://esempio.com/logo.png"
            />
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              Inserisci l'URL pubblico del tuo logo (formato PNG o JPG consigliato, sfondo trasparente).
            </p>
          </div>

          {formData.logo_url && (
            <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
              <p style={{ fontSize: '0.8rem', marginBottom: '0.5rem' }}>Anteprima:</p>
              <img 
                src={formData.logo_url} 
                alt="Anteprima logo" 
                style={{ maxWidth: '200px', maxHeight: '100px', objectFit: 'contain' }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          )}
        </div>

        {/* Sezione Dati Aziendali */}
        <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>Dati Aziendali</h3>
          
          <div className="form-group">
            <label>Nome Azienda *</label>
            <input 
              type="text" 
              value={formData.company_name} 
              onChange={e => setFormData({...formData, company_name: e.target.value})} 
              required 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Partita IVA / CF</label>
              <input 
                type="text" 
                value={formData.vat_number} 
                onChange={e => setFormData({...formData, vat_number: e.target.value})} 
              />
            </div>
            <div className="form-group">
              <label>Telefono</label>
              <input 
                type="tel" 
                value={formData.phone} 
                onChange={e => setFormData({...formData, phone: e.target.value})} 
              />
            </div>
          </div>

          <div className="form-group">
            <label>Indirizzo (Via e Numero)</label>
            <input 
              type="text" 
              value={formData.address} 
              onChange={e => setFormData({...formData, address: e.target.value})} 
            />
          </div>

          <div className="form-group">
            <label>Città</label>
            <input 
              type="text" 
              value={formData.city} 
              onChange={e => setFormData({...formData, city: e.target.value})} 
            />
          </div>
        </div>

        {/* Anteprima intestazione PDF */}
        <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>Anteprima Intestazione PDF</h3>
          <div style={{ 
            padding: '1.5rem', 
            background: '#fff', 
            border: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start'
          }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              {formData.logo_url && (
                <img 
                  src={formData.logo_url} 
                  alt="Logo" 
                  style={{ width: '60px', height: '60px', objectFit: 'contain' }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}
              <div>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                  {formData.company_name || 'Nome Azienda'}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {formData.address || 'Indirizzo'}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {formData.city || 'Città'} {formData.phone && `- Tel: ${formData.phone}`}
                </div>
                {formData.vat_number && (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    P.IVA: {formData.vat_number}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button type="submit">Salva Impostazioni</button>
        </div>
      </form>
    </div>
  );
}
