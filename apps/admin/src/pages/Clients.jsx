import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Clients() {
  const [clienti, setClienti] = useState([]);
  const [modalita, setModalita] = useState('lista');
  const [clienteCorrente, setClienteCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [ricerca, setRicerca] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    caricaClienti();
  }, []);

  const caricaClienti = () => {
    setLoading(true);
    const token = localStorage.getItem('sofa_token');
    fetch(`${API_URL}/api/admin/customers`, {
      headers: { 'Authorization': 'Basic ' + token }
    })
      .then(res => {
        if (!res.ok) throw new Error('Errore nel caricamento');
        return res.json();
      })
      .then(data => {
        setClienti(data || []);
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore: ' + err.message);
        setLoading(false);
      });
  };

  const formVuoto = {
    id: '',
    name: '',
    surname: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    notes: ''
  };

  const [form, setForm] = useState(formVuoto);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto });
    setClienteCorrente(null);
    setModalita('form');
  };

  const handleModifica = (cliente) => {
    setForm({
      id: cliente.id,
      name: cliente.name || '',
      surname: cliente.surname || '',
      email: cliente.email || '',
      phone: cliente.phone || '',
      address: cliente.address || '',
      city: cliente.city || '',
      notes: cliente.notes || ''
    });
    setClienteCorrente(cliente.id);
    setModalita('form');
  };

  const handleElimina = async (id) => {
    if (!window.confirm('Eliminare questo cliente?')) return;

    const token = localStorage.getItem('sofa_token');
    try {
      const res = await fetch(`${API_URL}/api/admin/customers/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': 'Basic ' + token }
      });
      if (res.ok) {
        setClienti(clienti.filter(c => c.id !== id));
        setMessaggio('Cliente eliminato');
        setTimeout(() => setMessaggio(''), 2000);
      } else {
        setMessaggio('Errore nell\'eliminazione');
      }
    } catch (err) {
      setMessaggio('Errore: ' + err.message);
    }
  };

  const handleSalva = async () => {
    if (!form.name.trim() && !form.surname.trim()) {
      setMessaggio('Inserire almeno il nome o il cognome');
      return;
    }

    setSaving(true);
    const token = localStorage.getItem('sofa_token');
    const method = clienteCorrente ? 'PUT' : 'POST';
    const url = clienteCorrente
      ? `${API_URL}/api/admin/customers/${clienteCorrente}`
      : `${API_URL}/api/admin/customers`;

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic ' + token
        },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        const data = await res.json();
        setMessaggio('Cliente salvato correttamente');
        await caricaClienti();
        setTimeout(() => {
          setModalita('lista');
          setMessaggio('');
        }, 1000);
      } else {
        setMessaggio('Errore nel salvataggio');
      }
    } catch (err) {
      setMessaggio('Errore: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleInviaWhatsApp = (cliente) => {
    if (!cliente.phone) {
      setMessaggio('Il cliente non ha un numero di telefono');
      return;
    }
    const nomeCompleto = `${cliente.name || ''} ${cliente.surname || ''}`.trim();
    const messaggio = `Gentile ${nomeCompleto},\n\n` +
      `siamo lieti di contattarLa.\n` +
      `Restiamo a disposizione per qualsiasi informazione.\n\n` +
      `Cordiali saluti,\nPiero Di Simone Salotti`;
    const numeroPulito = cliente.phone.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${numeroPulito}?text=${encodeURIComponent(messaggio)}`, '_blank');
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
    letterSpacing: '0.08em',
    marginRight: '0.5rem'
  };

  const buttonSecondaryStyle = {
    ...buttonStyle,
    background: '#fff',
    color: '#111',
    border: '1px solid #111'
  };

  const clientiFiltrati = clienti.filter(c => {
    const q = ricerca.toLowerCase();
    return (
      (c.name || '').toLowerCase().includes(q) ||
      (c.surname || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.phone || '').includes(q) ||
      (c.city || '').toLowerCase().includes(q)
    );
  });

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento clienti...</div>;
  }

  if (modalita === 'lista') {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Archivio Clienti</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              {clienti.length} {clienti.length === 1 ? 'cliente registrato' : 'clienti registrati'}
            </p>
          </div>
          <button onClick={handleNuovo} style={buttonStyle}>Nuovo cliente</button>
        </div>

        {clienti.length > 0 && (
          <div style={{ marginBottom: '1.5rem' }}>
            <input
              type="text"
              value={ricerca}
              onChange={(e) => setRicerca(e.target.value)}
              placeholder="Cerca per nome, cognome, email, telefono o città..."
              style={{ ...inputStyle, maxWidth: '400px' }}
            />
          </div>
        )}

        {clientiFiltrati.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
            {clienti.length === 0 ? 'Nessun cliente in archivio. Clicca "Nuovo cliente" per iniziare.' : 'Nessun risultato per la ricerca.'}
          </div>
        ) : (
          <div style={{ border: '1px solid #e5e5e5' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8f8f8', borderBottom: '1px solid #e5e5e5' }}>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Codice</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Nome</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Telefono</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Email</th>
                  <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Citta</th>
                  <th style={{ padding: '0.8rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Azioni</th>
                </tr>
              </thead>
              <tbody>
                {clientiFiltrati.map(c => (
                  <tr key={c.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace', color: '#555' }}>{c.customer_code}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>
                      {c.name} {c.surname}
                    </td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.phone || '-'}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.email || '-'}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.city || '-'}</td>
                    <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                      <button onClick={() => handleModifica(c)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>Modifica</button>
                      <button onClick={() => handleInviaWhatsApp(c)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem' }}>WhatsApp</button>
                      <button onClick={() => handleElimina(c.id)} style={{ ...buttonSecondaryStyle, padding: '0.3rem 0.6rem', fontSize: '0.7rem', color: '#c62828', borderColor: '#c62828' }}>Elimina</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
            {clienteCorrente ? 'Modifica cliente' : 'Nuovo cliente'}
          </h2>
          {clienteCorrente && (
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Codice: <strong style={{ fontFamily: 'monospace' }}>{form.customer_code || clienteCorrente}</strong>
            </p>
          )}
        </div>
        <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna alla lista</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
        <div>
          <label style={labelStyle}>Nome *</label>
          <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Es. Mario" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Cognome</label>
          <input type="text" name="surname" value={form.surname} onChange={handleChange} placeholder="Es. Rossi" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Telefono</label>
          <input type="text" name="phone" value={form.phone} onChange={handleChange} placeholder="Es. 393331234567" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Es. mario.rossi@email.it" style={inputStyle} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Indirizzo</label>
          <input type="text" name="address" value={form.address} onChange={handleChange} placeholder="Es. Via Roma 123" style={inputStyle} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Citta</label>
          <input type="text" name="city" value={form.city} onChange={handleChange} placeholder="Es. Canicatti" style={inputStyle} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Note</label>
          <textarea name="notes" value={form.notes} onChange={handleChange} rows="3" placeholder="Note sul cliente..." style={{ ...inputStyle, resize: 'vertical' }} />
        </div>
      </div>

      {messaggio && (
        <div style={{
          padding: '0.8rem',
          background: messaggio.includes('correttamente') || messaggio.includes('eliminato') ? '#e8f5e9' : '#ffebee',
          color: messaggio.includes('correttamente') || messaggio.includes('eliminato') ? '#2e7d32' : '#c62828',
          borderRadius: '4px',
          marginBottom: '1rem',
          fontSize: '0.9rem'
        }}>
          {messaggio}
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button onClick={handleSalva} disabled={saving} style={{ ...buttonStyle, opacity: saving ? 0.6 : 1 }}>
          {saving ? 'Salvataggio...' : 'Salva cliente'}
        </button>
        <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Annulla</button>
      </div>
    </div>
  );
}

export default Clients;
