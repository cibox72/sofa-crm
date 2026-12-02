import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';

const API_URL = 'https://workers.dev';

function Products() {
  const [prodotti, setProdotti] = useState([]);
  const [modalita, setModalita] = useState('lista');
  const [prodottoCorrente, setProdottoCorrente] = useState(null);
  const [guidaAperta, setGuidaAperta] = useState(false);
  const [messaggioSalvataggio, setMessaggioSalvataggio] = useState('');
  const [numeroWhatsApp, setNumeroWhatsApp] = useState('');
  const [nomeCliente, setNomeCliente] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [linkCopiato, setLinkCopiato] = useState(false);

  const urlVetrina = `${window.location.origin}/vetrina`;

  useEffect(() => {
    caricaProdotti();
    generaQrCode();
  }, []);

  const caricaProdotti = () => {
    setLoading(true);
    fetch(`${API_URL}/api/prodotti`)
      .then(res => res.json())
      .then(data => {
        setProdotti(data || []);
        setLoading(false);
      })
      .catch(err => {
        setMessaggioSalvataggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  };

  const generaQrCode = () => {
    QRCode.toDataURL(urlVetrina, {
      width: 400,
      margin: 2,
      color: {
        dark: '#111111',
        light: '#ffffff'
      }
    })
      .then(url => setQrDataUrl(url))
      .catch(err => console.error('Errore generazione QR:', err));
  };

  const handleCopiaLink = () => {
    navigator.clipboard.writeText(urlVetrina);
    setLinkCopiato(true);
    setTimeout(() => setLinkCopiato(false), 2500);
  };

  const formVuoto = {
    id: '',
    nome: '',
    descrizione: '',
    tessuti: '',
    colori: '',
    misure: '',
    immagini: '',
    prezzo: ''
  };

  const [form, setForm] = useState(formVuoto);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggioSalvataggio('');
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, id: 'DIV-' + Date.now().toString().slice(-6) });
    setProdottoCorrente(null);
    setModalita('form');
    setNumeroWhatsApp('');
    setNomeCliente('');
    setMessaggioSalvataggio('');
  };

  const handleModifica = (prodotto) => {
    setForm(prodotto);
    setProdottoCorrente(prodotto.id);
    setModalita('form');
    setNumeroWhatsApp('');
    setNomeCliente('');
    setMessaggioSalvataggio('');
  };

  const handleElimina = (id) => {
    if (window.confirm('Eliminare definitivamente questo prodotto?')) {
      setSaving(true);
      fetch(`${API_URL}/api/prodotti/${id}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          const aggiornati = prodotti.filter(p => p.id !== id);
          setProdotti(aggiornati);
          setSaving(false);
        })
        .catch(err => {
          setMessaggioSalvataggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const handleSalva = () => {
    if (!form.nome.trim()) {
      setMessaggioSalvataggio('Inserire almeno il nome del prodotto');
      return;
    }

    setSaving(true);
    const method = prodottoCorrente ? 'PUT' : 'POST';
    const url = prodottoCorrente
      ? `${API_URL}/api/prodotti/${form.id}`
      : `${API_URL}/api/prodotti`;

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
      .then(res => res.json())
      .then(data => {
        if (data.ok) {
          fetch(`${API_URL}/api/prodotti`)
            .then(res => res.json())
            .then(lista => {
              setProdotti(lista || []);
              setMessaggioSalvataggio('Prodotto salvato correttamente');
              setSaving(false);
              setTimeout(() => {
                setModalita('lista');
                setMessaggioSalvataggio('');
              }, 1200);
            });
        } else {
          setMessaggioSalvataggio('Errore nel salvataggio');
          setSaving(false);
        }
      })
      .catch(err => {
        setMessaggioSalvataggio('Errore: ' + err.message);
        setSaving(false);
      });
  };

  const handleInviaWhatsApp = () => {
    if (!numeroWhatsApp.trim()) {
      setMessaggioSalvataggio('Inserire il numero di telefono');
      return;
    }

    const messaggio = `Gentile${nomeCliente ? ' ' + nomeCliente : ' Cliente'},\n\n` +
      `come concordato Le invio il link al nostro catalogo divani.\n` +
      `Potra visionare modelli, misure e disponibilita dei tessuti.\n\n` +
      `${urlVetrina}\n\n` +
      `Resto a disposizione per qualsiasi informazione.\n\n` +
      `Cordiali saluti,\n` +
      `Piero Di Simone Salotti\n` +
      `Via Cimabue 13, Canicatti (AG)`;

    const numeroPulito = numeroWhatsApp.replace(/[^0-9]/g, '');
    const url = `https://wa.me{numeroPulito}?text=${encodeURIComponent(messaggio)}`;
    window.open(url, '_blank');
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
    padding: '0.65rem 1.3rem',
    background: '#111',
    color: '#fff',
    border: '1px solid #111',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginRight: '0.5rem',
    textDecoration: 'none',
    display: 'inline-block'
  };

  const buttonSecondaryStyle = {
    ...buttonStyle,
    background: '#fff',
    color: '#111',
    border: '1px solid #111'
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>Caricamento prodotti...</div>;
  }

  // VISTA LISTA + LINK VETRINA + QR CODE
  if (modalita === 'lista') {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', marginBottom: '0.3rem' }}>Catalogo Prodotti</h2>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              {prodotti.length} {prodotti.length === 1 ? 'modello pubblicato in vetrina' : 'modelli pubblicati in vetrina'}
            </p>
          </div>
          <button onClick={handleNuovo} style={buttonStyle}>
            Nuovo prodotto
          </button>
        </div>

        {/* BOX CONDIVISIONE VETRINA E QR CODE */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '2rem',
          padding: '1.5rem',
          background: '#f8f8f8',
          border: '1px solid #e0e0e0',
          borderRadius: '4px',
          marginBottom: '2rem'
        }}>
          <div style={{ flex: 1, minWidth: '260px' }}>
            <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#666', marginBottom: '0.4rem' }}>
              Vetrina Online Pubblica
            </p>
            <h3 style={{ fontFamily: 'serif', fontSize: '1.2rem', marginBottom: '0.6rem' }}>
              Link e QR Code del Negozio
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#555', marginBottom: '1rem', lineHeight: '1.5' }}>
              Condividi questo indirizzo sui social o invialo ai clienti per mostrare il catalogo aggiornato.
            </p>
            <div style={{
              padding: '0.6rem 0.8rem',
              background: '#fff',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontFamily: 'monospace',
              fontSize: '0.85rem',
              marginBottom: '1rem',
              wordBreak: 'break-all'
            }}>
              {urlVetrina}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button onClick={handleCopiaLink} style={buttonStyle}>
                {linkCopiato ? 'Link copiato' : 'Copia link'}
              </button>
              <a href="/vetrina" target="_blank" rel="noopener noreferrer" style={buttonSecondaryStyle}>
                Apri Vetrina
              </a>
              {qrDataUrl && (
                <a href={qrDataUrl} download="QR-Vetrina-PieroDiSimoneSalotti.png" style={buttonSecondaryStyle}>
                  Scarica QR Code
                </a>
              )}
            </div>
          </div>

          {qrDataUrl && (
            <div style={{
              background: '#fff',
              padding: '0.8rem',
              border: '1px solid #111',
              borderRadius: '4px',
              textAlign: 'center'
            }}>
              <img
                src={qrDataUrl}
                alt="QR Code Vetrina"
                style={{ width: '130px', height: '130px', objectFit: 'contain', display: 'block' }}
              />
              <span style={{ display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555', marginTop: '0.4rem' }}>
                Scansiona catalogo
              </span>
            </div>
          )}
        </div>

        {/* TABELLA PRODOTTI */}
        {prodotti.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', border: '1px dashed #ccc', color: '#888' }}>
            Nessun prodotto nel catalogo. Clicca "Nuovo prodotto" per iniziare.
          </div>
        ) : (
          <div style={{ border: '1px solid #e5e5e5' }}>
