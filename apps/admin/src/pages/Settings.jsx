import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Settings() {
  const [negozio, setNegozio] = useState({
    company_name: '',
    logo_url: '',
    address: '',
    phone: '',
    city: '',
    vat_number: '',
    cap: '',
    provincia: '',
    codice_fiscale: '',
    email: '',
    sito_web: '',
    iban: '',
    banca: '',
    intestatario_conto: ''
  });
  const [messaggio, setMessaggio] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('sofa_token');
    fetch(`${API_URL}/api/admin/company`, {
      headers: { 'Authorization': 'Basic ' + token }
    })
      .then(res => res.json())
      .then(data => {
        if (data && data.id) {
          setNegozio({
            company_name: data.company_name || '',
            logo_url: data.logo_url || '',
            address: data.address || '',
            phone: data.phone || '',
            city: data.city || '',
            vat_number: data.vat_number || '',
            cap: data.cap || '',
            provincia: data.provincia || '',
            codice_fiscale: data.codice_fiscale || '',
            email: data.email || '',
            sito_web: data.sito_web || '',
            iban: data.iban || '',
            banca: data.banca || '',
            intestatario_conto: data.intestatario_conto || ''
          });
        }
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    setNegozio({ ...negozio, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const handleSalva = async () => {
    if (!negozio.company_name.trim()) {
      setMessaggio('Inserire il nome dell\'azienda');
      return;
    }

    setSaving(true);
    const token = localStorage.getItem('sofa_token');

    try {
      const res = await fetch(`${API_URL}/api/admin/company`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic ' + token
        },
        body: JSON.stringify(negozio)
      });

      if (res.ok) {
        setMessaggio('Impostazioni salvate correttamente');
        setTimeout(() => setMessaggio(''), 2000);
      } else {
        setMessaggio('Errore nel salvataggio');
      }
    } catch (err) {
      setMessaggio('Errore: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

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
    padding: '0.7rem 1.5rem',
    background: '#111',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em'
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento impostazioni...</div>;
  }

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Impostazioni</h2>
        <p style={{ color: '#666', fontSize: '0.9rem' }}>
          Dati aziendali usati in preventivi, contratti e PDF.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Nome azienda *</label>
          <input type="text" name="company_name" value={negozio.company_name} onChange={handleChange} placeholder="Es. Piero Di Simone Salotti" style={inputStyle} />
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Logo (URL immagine)</label>
          <input type="text" name="logo_url" value={negozio.logo_url} onChange={handleChange} placeholder="https://..." style={inputStyle} />
          {negozio.logo_url && (
            <img src={negozio.logo_url} alt="Logo" style={{ marginTop: '0.8rem', maxWidth: '150px', maxHeight: '80px', border: '1px solid #e0e0e0', borderRadius: '4px' }} onError={(e) => { e.target.style.display = 'none'; }} />
          )}
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Indirizzo</label>
          <input type="text" name="address" value={negozio.address} onChange={handleChange} placeholder="Es. Via Cimabue 13" style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Citta</label>
          <input type="text" name="city" value={negozio.city} onChange={handleChange} placeholder="Es. Canicatti" style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>CAP</label>
          <input type="text" name="cap" value={negozio.cap} onChange={handleChange} placeholder="92024" style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Provincia</label>
          <input type="text" name="provincia" value={negozio.provincia} onChange={handleChange} placeholder="AG" style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Telefono</label>
          <input type="text" name="phone" value={negozio.phone} onChange={handleChange} placeholder="Es. 0922..." style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Email</label>
          <input type="email" name="email" value={negozio.email} onChange={handleChange} placeholder="Es. info@negozio.it" style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Partita IVA</label>
          <input type="text" name="vat_number" value={negozio.vat_number} onChange={handleChange} placeholder="IT12345678901" style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Codice Fiscale</label>
          <input type="text" name="codice_fiscale" value={negozio.codice_fiscale} onChange={handleChange} placeholder="..." style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Sito web</label>
          <input type="text" name="sito_web" value={negozio.sito_web} onChange={handleChange} placeholder="Es. www.negozio.it" style={inputStyle} />
        </div>

        <div style={{ gridColumn: '1 / -1', paddingTop: '1rem', borderTop: '1px solid #e5e5e5', marginTop: '0.5rem' }}>
          <label style={{ ...labelStyle, color: '#111', fontWeight: '600', marginBottom: '0.8rem' }}>Coordinate bancarie</label>
        </div>

        <div>
          <label style={labelStyle}>Banca</label>
          <input type="text" name="banca" value={negozio.banca} onChange={handleChange} placeholder="Es. Intesa Sanpaolo" style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Intestatario conto</label>
          <input type="text" name="intestatario_conto" value={negozio.intestatario_conto} onChange={handleChange} placeholder="Es. Piero Di Simone" style={inputStyle} />
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>IBAN</label>
          <input type="text" name="iban" value={negozio.iban} onChange={handleChange} placeholder="IT60 X054 2811 1010 0000 0123 456" style={{ ...inputStyle, fontFamily: 'monospace' }} />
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

      <button onClick={handleSalva} disabled={saving} style={{ ...buttonStyle, opacity: saving ? 0.6 : 1 }}>
        {saving ? 'Salvataggio in corso...' : 'Salva impostazioni'}
      </button>
    </div>
  );
}

export default Settings;
