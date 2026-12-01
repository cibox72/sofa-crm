import React, { useState, useEffect } from 'react';

const API_URL = 'https://sofa-crm-api.luigimairafotografo.workers.dev';

function Customers() {
  const [clienti, setClienti] = useState([]);
  const [modalita, setModalita] = useState('lista');
  const [clienteCorrente, setClienteCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ricerca, setRicerca] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('tutti');

  useEffect(() => {
    caricaClienti();
  }, []);

  const caricaClienti = () => {
    fetch(`${API_URL}/api/clienti`)
      .then(res => res.json())
      .then(data => {
        setClienti(data || []);
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  };

  const formVuoto = {
    id: '',
    tipo: 'privato',
    nome: '',
    cognome: '',
    azienda: '',
    codiceFiscale: '',
    pIva: '',
    indirizzo: '',
    citta: '',
    cap: '',
    provincia: '',
    telefono: '',
    email: '',
    note: ''
  };

  const [form, setForm] = useState(formVuoto);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, id: 'CLI-' + Date.now().toString().slice(-6) });
    setClienteCorrente(null);
    setModalita('form');
  };

  const handleVedi = (cli) => {
    setForm({
      id: cli.id,
      tipo: cli.tipo || 'privato',
      nome: cli.nome || '',
      cognome: cli.cognome || '',
      azienda: cli.azienda || '',
      codiceFiscale: cli.codice_fiscale || '',
      pIva: cli.p_iva || '',
      indirizzo: cli.indirizzo || '',
      citta: cli.citta || '',
      cap: cli.cap || '',
      provincia: cli.provincia || '',
      telefono: cli.telefono || '',
      email: cli.email || '',
      note: cli.note || ''
    });
    setClienteCorrente(cli.id);
    setModalita('vista');
  };

  const handleModifica = (cli) => {
    setForm({
      id: cli.id,
      tipo: cli.tipo || 'privato',
      nome: cli.nome || '',
      cognome: cli.cognome || '',
      azienda: cli.azienda || '',
      codiceFiscale: cli.codice_fiscale || '',
      pIva: cli.p_iva || '',
      indirizzo: cli.indirizzo || '',
      citta: cli.citta || '',
      cap: cli.cap || '',
      provincia: cli.provincia || '',
      telefono: cli.telefono || '',
      email: cli.email || '',
      note: cli.note || ''
    });
    setClienteCorrente(cli.id);
    setModalita('form');
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare questo cliente?')) {
      setSaving(true);
      fetch(`${API_URL}/api/clienti/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          const aggiornati = clienti.filter(c => c.id !== id);
          setClienti(aggiornati);
          setSaving(false);
          setModalita('lista');
          setMessaggio('Cliente eliminato');
          setTimeout(() => setMessaggio(''), 2000);
        })
        .catch(err => {
          setMessaggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const handleSalva = () => {
    if (!form.nome.trim()) {
      setMessaggio('Inserire almeno il nome');
      return;
    }

    setSaving(true);
    const method = clienteCorrente ? 'PUT' : 'POST';
    const url = clienteCorrente
      ? `${API_URL}/api/clienti/${form.id}`
      : `${API_URL}/api/clienti`;

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
      .then(res => res.json())
      .then(data => {
        if (data.ok) {
          caricaClienti();
          setMessaggio('Cliente salvato correttamente');
          setSaving(false);
          setTimeout(() => {
            setModalita('lista');
            setMessaggio('');
          }, 1500);
        } else {
          setMessaggio('Errore nel salvataggio');
          setSaving(false);
        }
      })
      .catch(err => {
        setMessaggio('Errore: ' + err.message);
        setSaving(false);
      });
  };

  const handleInviaWhatsApp = (cli) => {
    if (!cli.telefono) {
      setMessaggio('Il cliente non ha un numero di telefono');
      return;
    }
    const nomeCompleto = cli.tipo === 'azienda' ? (cli.azienda || cli.nome) : `${cli.nome} ${cli.cognome || ''}`.trim();
    const messaggio = `Gentile ${nomeCompleto},\n\n` +
      `La contattiamo per conto di Piero Di Simone Salotti.\n` +
      `Restiamo a disposizione per qualsiasi informazione.\n\n` +
      `Cordiali saluti`;
    const numeroPulito = cli.telefono.replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${numeroPulito}?text=${encodeURIComponent(messaggio)}`, '_blank');
  };

  const handleInviaEmail = (cli) => {
    if (!cli.email) {
      setMessaggio('Il cliente non ha un indirizzo email');
      return;
    }
    const nomeCompleto = cli.tipo === 'azienda' ? (cli.azienda || cli.nome) : `${cli.nome} ${cli.cognome || ''}`.trim();
    const subject = encodeURIComponent(`Contatto da Piero Di Simone Salotti`);
    const body = encodeURIComponent(`Gentile ${nomeCompleto},\n\nLa contattiamo per conto di Piero Di Simone Salotti.\n\nCordiali saluti`);
    window.open(`mailto:${cli.email}?subject=${subject}&body=${body}`, '_blank');
  };

  const clientiFiltrati = clienti.filter(c => {
    const matchRicerca = ricerca === '' ||
      (c.nome || '').toLowerCase().includes(ricerca.toLowerCase()) ||
      (c.cognome || '').toLowerCase().includes(ricerca.toLowerCase()) ||
      (c.azienda || '').toLowerCase().includes(ricerca.toLowerCase()) ||
      (c.email || '').toLowerCase().includes(ricerca.toLowerCase()) ||
      (c.telefono || '').includes(ricerca);
    const matchTipo = filtroTipo === 'tutti' || c.tipo === filtroTipo;
    return matchRicerca && matchTipo;
  });

  const tipoLabel = {
    privato: { bg: '#e3f2fd', color: '#1565c0', testo: 'Privato' },
    azienda: { bg: '#fff3e0', color: '#e65100', testo: 'Azienda' }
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

  const inputReadOnlyStyle = {
    ...inputStyle,
    background: '#f8f8f8',
    color: '#333'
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
    padding: '0.6rem 1.2rem',
    background: '#111',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginRight: '0.4rem'
  };

  const buttonSecondaryStyle = {
    ...buttonStyle,
    background: '#fff',
    color: '#111',
    border: '1px solid #111'
  };

  const buttonDangerStyle = {
    ...buttonStyle,
    background: '#fff',
    color: '#c62828',
    border: '1px solid #c62828'
  };

  const buttonSmallStyle = {
    padding: '0.3rem 0.6rem',
    background: '#fff',
    color: '#111',
    border: '1px solid #111',
    borderRadius: '3px',
    cursor: 'pointer',
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginRight: '0.3rem'
  };

  const buttonSmallDangerStyle = {
    ...buttonSmallStyle,
    color: '#c62828',
    borderColor: '#c62828'
  };

  const nomeVisualizzato = (cli) => {
    return cli.tipo === 'azienda'
      ? (cli.azienda || cli.nome)
      : `${cli.nome} ${cli.cognome || ''}`.trim();
  };

  // LOADING
  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento clienti...</div>;
  }

  // VISTA DETTAGLIO (sola lettura)
  if (modalita === 'vista') {
    return (
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Scheda Cliente</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Codice: <strong style={{ fontFamily: 'monospace' }}>{form.id}</strong>
              <span style={{
                marginLeft: '0.8rem',
                padding: '0.2rem 0.6rem',
                background: tipoLabel[form.tipo]?.bg || '#f5f5f5',
                color: tipoLabel[form.tipo]?.color || '#666',
                fontSize: '0.7rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                borderRadius: '3px'
              }}>
                {tipoLabel[form.tipo]?.testo || form.tipo}
              </span>
            </p>
          </div>
          <button onClick={() => setModalita('lista')} style={buttonSecondaryStyle}>Torna alla lista</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={labelStyle}>{form.tipo === 'azienda' ? 'Ragione sociale' : 'Nome'}</label>
            <div style={inputReadOnlyStyle}>{form.nome || '-'}</div>
          </div>
          {form.tipo === 'privato' && (
            <div>
              <label style={labelStyle}>Cognome</label>
              <div style={inputReadOnlyStyle}>{form.cognome || '-'}</div>
            </div>
          )}
          {form.tipo === 'azienda' && (
            <div>
              <label style={labelStyle}>Partita IVA</label>
              <div style={inputReadOnlyStyle}>{form.pIva || '-'}</div>
            </div>
          )}
          <div>
            <label style={labelStyle}>Codice Fiscale</label>
            <div style={inputReadOnlyStyle}>{form.codiceFiscale || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Telefono</label>
            <div style={inputReadOnlyStyle}>{form.telefono || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <div style={inputReadOnlyStyle}>{form.email || '-'}</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Indirizzo</label>
            <div style={inputReadOnlyStyle}>{form.indirizzo || '-'}</div>
          </div>
          <div>
            <label style={labelStyle}>Citta</label>
            <div style={inputReadOnlyStyle}>{form.citta || '-'}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>CAP</label>
              <div style={inputReadOnlyStyle}>{form.cap || '-'}</div>
            </div>
            <div>
              <label style={labelStyle}>Provincia</label>
              <div style={inputReadOnlyStyle}>{form.provincia || '-'}</div>
            </div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Note</label>
            <div style={{ ...inputReadOnlyStyle, minHeight: '60px', whiteSpace: 'pre-wrap' }}>{form.note || '-'}</div>
          </div>
        </div>

        {messaggio && (
          <div style={{
            padding: '0.8rem',
            background: messaggio.includes('eliminato') ? '#e8f5e9' : '#ffebee',
            color: messaggio.includes('eliminato') ? '#2e7d32' : '#c62828',
            borderRadius: '4px',
            marginBottom: '1rem',
            fontSize: '0.9rem'
          }}>
            {messaggio}
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
          <button onClick={() => setModalita('form')} style={buttonStyle}>Modifica</button>
          {form.telefono && (
            <button onClick={() => handleInviaWhatsApp({ ...form, nome: form.nome, cognome: form.cognome, azienda: form.azienda })} style={buttonSecondaryStyle}>WhatsApp</button>
          )}
          {form.email && (
            <button onClick={() => handleInviaEmail({ ...form, nome: form.nome, cognome: form.cognome, azienda: form.azienda })} style={buttonSecondaryStyle}>Email</button>
          )}
          <button onClick={() => handleElimina(form.id)} style={buttonDangerStyle}>Elimina</button>
        </div>
      </div>
    );
  }

  // FORM (creazione/modifica)
  if (modalita === 'form') {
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
            <label style={labelStyle}>Tipo *</label>
            <select name="tipo" value={form.tipo} onChange={handleChange} style={inputStyle}>
              <option value="privato">Privato</option>
              <option value="azienda">Azienda</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>{form.tipo === 'azienda' ? 'Nome Azienda *' : 'Nome *'}</label>
            <input type="text" name="nome" value={form.nome} onChange={handleChange} placeholder={form.tipo === 'azienda' ? 'Es. Sofa Design S.r.l.' : 'Es. Mario'} style={inputStyle} />
          </div>
          {form.tipo === 'privato' && (
            <div>
              <label style={labelStyle}>Cognome</label>
              <input type="text" name="cognome" value={form.cognome} onChange={handleChange} placeholder="Es. Rossi" style={inputStyle} />
            </div>
          )}
          {form.tipo === 'azienda' && (
            <div>
              <label style={labelStyle}>Partita IVA</label>
              <input type="text" name="pIva" value={form.pIva} onChange={handleChange} placeholder="01234567890" style={inputStyle} />
            </div>
          )}
          <div>
            <label style={labelStyle}>Codice Fiscale</label>
            <input type="text" name="codiceFiscale" value={form.codiceFiscale} onChange={handleChange} placeholder="RSSMRA80A01H501U" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Telefono</label>
            <input type="text" name="telefono" value={form.telefono} onChange={handleChange} placeholder="Es. 393331234567" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="esempio@email.it" style={inputStyle} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Indirizzo</label>
            <input type="text" name="indirizzo" value={form.indirizzo} onChange={handleChange} placeholder="Via Roma 123" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Citta</label>
            <input type="text" name="citta" value={form.citta} onChange={handleChange} placeholder="Canicatti" style={inputStyle} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>CAP</label>
              <input type="text" name="cap" value={form.cap} onChange={handleChange} placeholder="92024" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Provincia</label>
              <input type="text" name="provincia" value={form.provincia} onChange={handleChange} placeholder="AG" style={inputStyle} />
            </div>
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
          <button onClick={handleSalva} style={buttonStyle} disabled={saving}>
            {saving ? 'Salvataggio...' : 'Salva'}
          </button>
          <button onClick={() => { setModalita('vista'); setMessaggio(''); }} style={buttonSecondaryStyle}>Annulla</button>
        </div>
      </div>
    );
  }

  // LISTA
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Archivio Clienti</h2>
          <p style={{ color: '#666', fontSize: '0.9rem' }}>
            {clientiFiltrati.length} {clientiFiltrati.length === 1 ? 'cliente' : 'clienti'} {filtroTipo !== 'tutti' ? `(${tipoLabel[filtroTipo]?.testo})` : 'registrati'}
          </p>
        </div>
        <button onClick={handleNuovo} style={buttonStyle}>Nuovo cliente</button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          value={ricerca}
          onChange={(e) => setRicerca(e.target.value)}
          placeholder="Cerca per nome, cognome, azienda, email, telefono..."
          style={{ flex: 1, minWidth: '250px', padding: '0.7rem', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '0.9rem' }}
        />
        <select
          value={filtroTipo}
          onChange={(e) => setFiltroTipo(e.target.value)}
          style={{ padding: '0.7rem', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '0.9rem', background: '#fff' }}
        >
          <option value="tutti">Tutti i tipi</option>
          <option value="privato">Privati</option>
          <option value="azienda">Aziende</option>
        </select>
      </div>

      {clientiFiltrati.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
          {clienti.length === 0 ? 'Nessun cliente registrato. Clicca "Nuovo cliente" per iniziare.' : 'Nessun cliente corrisponde ai filtri applicati.'}
        </div>
      ) : (
        <div style={{ border: '1px solid #e5e5e5' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f8f8', borderBottom: '1px solid #e5e5e5' }}>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Tipo</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Nome</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Contatti</th>
                <th style={{ padding: '0.8rem', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Citta</th>
                <th style={{ padding: '0.8rem', textAlign: 'right', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>Azioni</th>
              </tr>
            </thead>
            <tbody>
              {clientiFiltrati.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '0.8rem' }}>
                    <span style={{
                      padding: '0.2rem 0.6rem',
                      background: tipoLabel[c.tipo]?.bg || '#f5f5f5',
                      color: tipoLabel[c.tipo]?.color || '#666',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      borderRadius: '3px'
                    }}>
                      {tipoLabel[c.tipo]?.testo || c.tipo}
                    </span>
                  </td>
                  <td style={{ padding: '0.8rem', fontSize: '0.9rem', fontWeight: '500' }}>{nomeVisualizzato(c)}</td>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem', color: '#666' }}>
                    {c.telefono && <div>{c.telefono}</div>}
                    {c.email && <div style={{ fontSize: '0.8rem' }}>{c.email}</div>}
                    {!c.telefono && !c.email && '-'}
                  </td>
                  <td style={{ padding: '0.8rem', fontSize: '0.85rem', color: '#666' }}>{c.citta || '-'}</td>
                  <td style={{ padding: '0.8rem', textAlign: 'right' }}>
                    <button onClick={() => handleVedi(c)} style={buttonSmallStyle}>Vedi</button>
                    <button onClick={() => handleModifica(c)} style={buttonSmallStyle}>Modifica</button>
                    {c.telefono && (
                      <button onClick={() => handleInviaWhatsApp(c)} style={buttonSmallStyle} title="WhatsApp">WA</button>
                    )}
                    {c.email && (
                      <button onClick={() => handleInviaEmail(c)} style={buttonSmallStyle} title="Email">@</button>
                    )}
                    <button onClick={() => handleElimina(c.id)} style={buttonSmallDangerStyle}>Elimina</button>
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

export default Customers;
