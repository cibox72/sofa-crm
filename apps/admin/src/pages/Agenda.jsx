import React, { useState, useEffect } from 'react';

const API_URL = 'https://workers.dev';
const ORE_GIORNATA = Array.from({ length: 17 }, (_, i) => i + 8); // Dalle 08:00 alle 00:00 (24:00)

function Agenda() {
  const [appuntamenti, setAppuntamenti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [dataSelezionata, setDataSelezionata] = useState(new Date().toISOString().split('T')[0]);
  const [mostraForm, setMostraForm] = useState(false);
  const [appuntamentoCorrente, setAppuntamentoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    caricaDati();
  }, []);

  const caricaDati = () => {
    setLoading(true);
    Promise.all([
      fetch(`${API_URL}/api/agenda`).then(r => r.json()),
      fetch(`${API_URL}/api/clienti`).then(r => r.json()),
      fetch(`${API_URL}/api/prodotti`).then(r => r.json())
    ])
      .then(([appData, cliData, prodData]) => {
        setAppuntamenti(appData || []);
        setClienti(cliData || []);
        setProdotti(prodData || []);
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  };

  const formVuoto = {
    id: '',
    data: dataSelezionata,
    ora: '09:00',
    tipo: 'appuntamento',
    clienteId: '',
    cliente: '',
    telefono: '',
    prodotto: '',
    note: '',
    stato: 'programmato'
  };

  const [form, setForm] = useState(formVuoto);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const handleSelezionaCliente = (e) => {
    const id = e.target.value;
    const cli = clienti.find(c => c.id === id);
    if (cli) {
      const nomeCompleto = cli.tipo === 'azienda'
        ? (cli.azienda || cli.nome)
        : `${cli.nome} ${cli.cognome || ''}`.trim();
      setForm({
        ...form,
        clienteId: id,
        cliente: nomeCompleto,
        telefono: cli.telefono || ''
      });
    } else {
      setForm({ ...form, clienteId: '' });
    }
  };

  const spostaGiorno = (giorni) => {
    const d = new Date(dataSelezionata + 'T12:00:00');
    d.setDate(d.getDate() + giorni);
    setDataSelezionata(d.toISOString().split('T')[0]);
  };

  const vaiAOggi = () => {
    setDataSelezionata(new Date().toISOString().split('T')[0]);
  };

  const formattaDataEstesa = (isoDate) => {
    const d = new Date(isoDate + 'T12:00:00');
    return d.toLocaleDateString('it-IT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const handleNuovoSuOra = (oraNumero) => {
    const oraStr = oraNumero === 24 ? '00:00' : `${String(oraNumero).padStart(2, '0')}:00`;
    setForm({
      ...formVuoto,
      id: 'APP-' + Date.now().toString().slice(-6),
      data: dataSelezionata,
      ora: oraStr
    });
    setAppuntamentoCorrente(null);
    setMessaggio('');
    setMostraForm(true);
  };

  const handleModifica = (app) => {
    setForm({
      id: app.id,
      data: app.data,
      ora: app.ora,
      tipo: app.tipo || 'appuntamento',
      clienteId: '',
      cliente: app.cliente || '',
      telefono: app.telefono || '',
      prodotto: app.prodotto || '',
      note: app.note || '',
      stato: app.stato || 'programmato'
    });
    setAppuntamentoCorrente(app.id);
    setMessaggio('');
    setMostraForm(true);
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare definitivamente questo appuntamento?')) {
      setSaving(true);
      fetch(`${API_URL}/api/agenda/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          setAppuntamenti(appuntamenti.filter(a => a.id !== id));
          setSaving(false);
          setMostraForm(false);
          setMessaggio('Appuntamento eliminato');
          setTimeout(() => setMessaggio(''), 2000);
        })
        .catch(err => {
          setMessaggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const handleSalva = () => {
    if (!form.data.trim() || !form.ora.trim()) {
      setMessaggio('Inserire data e ora');
      return;
    }

    setSaving(true);
    const method = appuntamentoCorrente ? 'PUT' : 'POST';
    const url = appuntamentoCorrente
      ? `${API_URL}/api/agenda/${form.id}`
      : `${API_URL}/api/agenda`;

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
      .then(res => res.json())
      .then(data => {
        if (data.ok) {
          fetch(`${API_URL}/api/agenda`)
            .then(res => res.json())
            .then(lista => {
              setAppuntamenti(lista || []);
              setSaving(false);
              setMostraForm(false);
              setMessaggio('Appuntamento salvato');
              setTimeout(() => setMessaggio(''), 2000);
            });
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

  const handleInviaWhatsApp = (app) => {
    if (!app.telefono) return;
    const dataIt = new Date(app.data + 'T12:00:00').toLocaleDateString('it-IT');
    const testo = `Gentile ${app.cliente || 'Cliente'},\n\n` +
      `Le ricordiamo il nostro appuntamento fissato per il giorno ${dataIt} alle ore ${app.ora}.\n` +
      `Restiamo a Sua completa disposizione.\n\n` +
      `Cordiali saluti,\nPiero Di Simone Salotti\nVia Cimabue 13, Canicatti (AG)`;
    const num = app.telefono.replace(/[^0-9]/g, '');
    window.open(`https://wa.me{num}?text=${encodeURIComponent(testo)}`, '_blank');
  };

  const appuntamentiDelGiorno = appuntamenti.filter(a => a.data === dataSelezionata);

  const getAppuntamentiPerOra = (oraNumero) => {
    return appuntamentiDelGiorno
      .filter(a => {
        if (!a.ora) return false;
        const h = parseInt(a.ora.split(':')[0], 10);
        if (oraNumero === 24) return h === 0;
        return h === oraNumero;
      })
      .sort((a, b) => a.ora.localeCompare(b.ora));
  };

  const tipoEtichetta = {
    appuntamento: 'Appuntamento',
    consegna: 'Consegna',
    sopralluogo: 'Sopralluogo',
    chiamata: 'Chiamata',
    altro: 'Altro'
  };

  const statoStile = {
    programmato: { bg: '#f5f5f5', color: '#111', border: '#111' },
    completato: { bg: '#e8f5e9', color: '#2e7d32', border: '#2e7d32' },
    annullato: { bg: '#ffebee', color: '#c62828', border: '#c62828' }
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
    padding: '0.6rem 1.2rem',
    background: '#111',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em'
  };

  const buttonSecondaryStyle = {
    ...buttonStyle,
    background: '#fff',
    color: '#111',
    border: '1px solid #111'
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento agenda...</div>;
  }

  return (
    <div style={{ maxWidth: '1000px' }}>
      {/* INTESTAZIONE STILE AGENDA CARTACEA */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        paddingBottom: '1.5rem',
        marginBottom: '1.5rem',
        borderBottom: '2px solid #111'
      }}>
        <div>
          <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#666', marginBottom: '0.2rem' }}>
            Agenda Giornaliera ({appuntamentiDelGiorno.length} {appuntamentiDelGiorno.length === 1 ? 'impegno' : 'impegni'})
          </p>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', textTransform: 'capitalize', margin: 0 }}>
            {formattaDataEstesa(dataSelezionata)}
          </h2>
        </div>

        {/* VAI ALLA DATA E NAVIGAZIONE GIORNI */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button onClick={() => spostaGiorno(-1)} style={buttonSecondaryStyle}>Giorno Prec.</button>
          <button onClick={vaiAOggi} style={buttonSecondaryStyle}>Oggi</button>
          <button onClick={() => spostaGiorno(1)} style={buttonSecondaryStyle}>Giorno Succ.</button>
          <input
            type="date"
            value={dataSelezionata}
            onChange={(e) => e.target.value && setDataSelezionata(e.target.value)}
            title="Vai alla data"
            style={{
              padding: '0.5rem 0.7rem',
              border: '1px solid #111',
              borderRadius: '4px',
              fontSize: '0.85rem',
              fontFamily: 'inherit',
              background: '#fff'
            }}
          />
          <button onClick={() => handleNuovoSuOra(9)} style={buttonStyle}>Nuovo</button>
        </div>
      </div>

      {messaggio && (
        <div style={{
          padding: '0.8rem',
          background: messaggio.includes('salvato') || messaggio.includes('eliminato') ? '#e8f5e9' : '#ffebee',
          color: messaggio.includes('salvato') || messaggio.includes('eliminato') ? '#2e7d32' : '#c62828',
          borderRadius: '4px',
          marginBottom: '1rem',
          fontSize: '0.9rem'
        }}>
          {messaggio}
