import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Settings() {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    nomeAzienda: '',
    indirizzo: '',
    citta: '',
    cap: '',
    provincia: '',
    pIva: '',
    codiceFiscale: '',
    telefono: '',
    email: '',
    sitoWeb: '',
    iban: '',
    banca: '',
    intestatarioConto: '',
    logo: ''
  });

  useEffect(() => {
    fetch(`${API_URL}/api/negozio`)
      .then(res => res.json())
      .then(data => {
        if (data && data.id) {
          setForm({
            nomeAzienda: data.nome_azienda || '',
            indirizzo: data.indirizzo || '',
            citta: data.citta || '',
            cap: data.cap || '',
            provincia: data.provincia || '',
            pIva: data.p_iva || '',
            codiceFiscale: data.codice_fiscale || '',
            telefono: data.telefono || '',
            email: data.email || '',
            sitoWeb: data.sito_web || '',
            iban: data.iban || '',
            banca: data.banca || '',
            intestatarioConto: data.intestatario_conto || '',
            logo: data.logo || ''
          });
        }
        setLoading(false);
      })
      .catch(err => {
        setError('Errore nel caricamento dei dati: ' + err.message);
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSaved(false);
    setError('');
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError('Il logo deve essere inferiore a 2 MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, logo: reader.result });
        setSaved(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    setSaved(false);
    setError('');

    fetch(`${API_URL}/api/negozio`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
      .then(res => res.json())
      .then(data => {
        if (data.ok) {
          setSaved(true);
          setTimeout(() => setSaved(false), 3000);
        } else {
          setError('Errore nel salvataggio');
        }
      })
      .catch(err => setError('Errore: ' + err.message));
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

  const sectionStyle = {
    marginBottom: '2.5rem',
    paddingBottom: '2rem',
    borderBottom: '1px solid #eee'
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento dati...</div>;
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.5rem' }}>Impostazioni Negozio</h2>
        <p style={{ color: '#666', fontSize: '0.9rem' }}>
          Inserisci i dati della tua attivita. Queste informazioni appariranno su preventivi, contratti e comunicazioni.
        </p>
      </div>

      {error && (
        <div style={{ padding: '0.8rem', background: '#ffebee', color: '#c62828', borderRadius: '4px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      <div style={sectionStyle}>
        <h3 style={{ fontFamily: 'serif', fontSize: '1.2rem', marginBottom: '1.2rem', color: '#111' }}>Logo Azienda</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          {form.logo ? (
            <img src={form.logo} alt="Logo" style={{ width: '120px', height: '120px', objectFit: 'contain', border: '1px solid #e0e0e0', borderRadius: '4px', padding: '0.5rem' }} />
          ) : (
            <div style={{ width: '120px', height: '120px', border: '2px dashed #ccc', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999', fontSize: '0.85rem' }}>Nessun logo</div>
          )}
          <div>
            <label style={{ display: 'inline-block', padding: '0.6rem 1.2rem', background: '#111', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Carica logo
              <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} />
            </label>
            {form.logo && <p style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem' }}>Formato consigliato: JPG o PNG, max 2 MB</p>}
          </div>
        </div>
      </div>

      <div style={sectionStyle}>
        <h3 style={{ fontFamily: 'serif', fontSize: '1.2rem', marginBottom: '1.2rem', color: '#111' }}>Dati Aziendali</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Nome Azienda *</label>
            <input type="text" name="nomeAzienda" value={form.nomeAzienda} onChange={handleChange} placeholder="Es. Sofa Design S.r.l." style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Indirizzo</label>
            <input type="text" name="indirizzo" value={form.indirizzo} onChange={handleChange} placeholder="Via Roma 123" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Citta</label>
            <input type="text" name="citta" value={form.citta} onChange={handleChange} placeholder="Milano" style={inputStyle} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>CAP</label>
              <input type="text" name="cap" value={form.cap} onChange={handleChange} placeholder="20100" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Provincia</label>
              <input type="text" name="provincia" value={form.provincia} onChange={handleChange} placeholder="MI" style={inputStyle} />
            </div>
          </div>
        </div>
      </div>

      <div style={sectionStyle}>
        <h3 style={{ fontFamily: 'serif', fontSize: '1.2rem', marginBottom: '1.2rem', color: '#111' }}>Contatti e Dati Fiscali</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
          <div>
            <label style={labelStyle}>Partita IVA</label>
            <input type="text" name="pIva" value={form.pIva} onChange={handleChange} placeholder="01234567890" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Codice Fiscale</label>
            <input type="text" name="codiceFiscale" value={form.codiceFiscale} onChange={handleChange} placeholder="01234567890" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Telefono</label>
            <input type="text" name="telefono" value={form.telefono} onChange={handleChange} placeholder="+39 02 1234567" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="info@sofadesign.it" style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Sito Web</label>
            <input type="text" name="sitoWeb" value={form.sitoWeb} onChange={handleChange} placeholder="www.sofadesign.it" style={inputStyle} />
          </div>
        </div>
      </div>

      <div style={sectionStyle}>
        <h3 style={{ fontFamily: 'serif', fontSize: '1.2rem', marginBottom: '1.2rem', color: '#111' }}>Dati Bancari</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Intestatario Conto</label>
            <input type="text" name="intestatarioConto" value={form.intestatarioConto} onChange={handleChange} placeholder="Sofa Design S.r.l." style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Banca</label>
            <input type="text" name="banca" value={form.banca} onChange={handleChange} placeholder="Intesa Sanpaolo" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>IBAN</label>
            <input type="text" name="iban" value={form.iban} onChange={handleChange} placeholder="IT00 X000 0000 0000 0000 0000 000" style={inputStyle} />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <button onClick={handleSave} style={{ padding: '0.8rem 2rem', background: '#111', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Salva impostazioni
        </button>
        {saved && <span style={{ color: '#2e7d32', fontSize: '0.9rem' }}>Impostazioni salvate correttamente</span>}
      </div>
    </div>
  );
}

export default Settings;
