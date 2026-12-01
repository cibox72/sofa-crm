import React, { useState, useEffect } from 'react';

function Clients() {
  const [clienti, setClienti] = useState([]);
  const [modalita, setModalita] = useState('lista');
  const [clienteCorrente, setClienteCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [ricerca, setRicerca] = useState('');

  useEffect(() => {
    const salvati = localStorage.getItem('clienti_archivio');
    if (salvati) {
      setClienti(JSON.parse(salvati));
    }
  }, []);

  const formVuoto = {
    id: '',
    nome: '',
    cognome: '',
    telefono: '',
    email: '',
    indirizzo: '',
    citta: '',
    cap: '',
    provincia: '',
    pIva: '',
    codiceFiscale: '',
    note: ''
  };

  const [form, setForm] = useState(formVuoto);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const generaId = () => {
    return 'CLI-' + Date.now().toString().slice(-6);
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, id: generaId() });
    setClienteCorrente(null);
    setModalita('form');
  };

  const handleModifica = (cliente) => {
    setForm(cliente);
    setClienteCorrente(cliente.id);
    setModalita('form');
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare questo cliente?')) {
      const aggiornati = clienti.filter(c => c.id !== id);
      setClienti(aggiornati);
      localStorage.setItem('clienti_archivio', JSON.stringify(aggiornati));
    }
  };

  const handleSalva = () => {
    if (!form.nome.trim() && !form.cognome.trim()) {
      setMessaggio('Inserire almeno il nome o il cognome del cliente');
      return;
    }

    let aggiornati;
    if (clienteCorrente) {
      aggiornati = clienti.map(c => c.id === form.id ? form : c);
    } else {
      aggiornati = [...clienti, form];
    }

    setClienti(aggiornati);
    localStorage.setItem('clienti_archivio', JSON.stringify(aggiornati));
    setMessaggio('Cliente salvato correttamente');
    setTimeout(() => {
      setModalita('lista');
      setMessaggio('');
    }, 1500);
  };

  const handleInviaWhatsApp = (cliente) => {
    if (!cliente.telefono) {
      setMessaggio('Il cliente non ha un numero di telefono');
      return;
    }
    const negozio = JSON.parse(localStorage.getItem('negozio_dati') || '{}');
    const nomeNegozio = negozio.nomeAzienda || 'Piero Di Simone Salotti';
    const messaggio = `Gentile ${cliente.nome || cliente.cognome},\n\n` +
      `siamo lieti di contattarLa.\n` +
      `Restiamo a disposizione per qualsiasi informazione.\n\n` +
      `Cordiali saluti,\n${nomeNegozio}`;
    const numeroPulito = cliente.telefono.replace(/[^0-9]/g, '');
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

  // Filtro ricerca
  const clientiFiltrati = clienti.filter(c => {
    const q = ricerca.toLowerCase();
    return (
      (c.nome || '').toLowerCase().includes(q) ||
      (c.cognome || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.telefono || '').includes(q) ||
      (c.citta || '').toLowerCase().includes(q)
    );
  });

  // VISTA LISTA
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
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem', fontFamily: 'monospace', color: '#555' }}>{c.id}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>
                      {c.nome} {c.cognome}
                      {c.pIva && <span style={{ display: 'block', fontSize: '0.75rem', color: '#888', fontWeight: 'normal' }}>P.IVA: {c.pIva}</span>}
                    </td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.telefono || '-'}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.email || '-'}</td>
                    <td style={{ padding: '0.8rem', fontSize: '0.85rem' }}>{c.citta || '-'}</td>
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

  // VISTA FORM
  return (
    <div style={{ maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>
            {clienteCorrente ? 'Modifica cliente' : 'Nuovo cliente'}
          </h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            Codice: <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong>
          </p>
        </div>
        <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna alla lista</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
        <div>
          <label style={labelStyle}>Nome *</label>
          <input type="text" name="nome" value={form.nome} onChange={handleChange} placeholder="Es. Mario" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Cognome</label>
          <input type="text" name="cognome" value={form.cognome} onChange={handleChange} placeholder="Es. Rossi" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Telefono</label>
          <input type="text" name="telefono" value={form.telefono} onChange={handleChange} placeholder="Es. 393331234567" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Email</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Es. mario.rossi@email.it" style={inputStyle} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Indirizzo</label>
          <input type="text" name="indirizzo" value={form.indirizzo} onChange={handleChange} placeholder="Es. Via Roma 123" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Citta</label>
          <input type="text" name="citta" value={form.citta} onChange={handleChange} placeholder="Es. Milano" style={inputStyle} />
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
        <div>
          <label style={labelStyle}>Partita IVA</label>
          <input type="text" name="pIva" value={form.pIva} onChange={handleChange} placeholder="01234567890" style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Codice Fiscale</label>
          <input type="text" name="codiceFiscale" value={form.codiceFiscale} onChange={handleChange} placeholder="RSSMRA80A01H501U" style={inputStyle} />
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Note</label>
          <textarea name="note" value={form.note} onChange={handleChange} rows="3" placeholder="Note sul cliente..." style={{ ...inputStyle, resize: 'vertical' }} />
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

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button onClick={handleSalva} style={buttonStyle}>Salva cliente</button>
        <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Annulla</button>
      </div>
    </div>
  );
}

export default Clients;
