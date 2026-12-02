import React, { useState, useEffect } from 'react';

const API_URL = 'https://workers.dev';

function Quotes() {
  const [preventivi, setPreventivi] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [modalita, setModalita] = useState('lista');
  const [preventivoCorrente, setPreventivoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [numeroWhatsApp, setNumeroWhatsApp] = useState('');
  const [ricerca, setRicerca] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    caricaDati();
  }, []);

  const caricaDati = () => {
    Promise.all([
      fetch(`${API_URL}/api/preventivi`).then(r => r.json()),
      fetch(`${API_URL}/api/prodotti`).then(r => r.json()),
      fetch(`${API_URL}/api/clienti`).then(r => r.json()),
      fetch(`${API_URL}/api/negozio`).then(r => r.json())
    ])
      .then(([prev, prod, cli, neg]) => {
        setPreventivi(prev || []);
        setProdotti(prod || []);
        setClienti(cli || []);
        setNegozio(neg || {});
        setLoading(false);
      })
      .catch(err => {
        setMessaggio('Errore nel caricamento: ' + err.message);
        setLoading(false);
      });
  };

  const formVuoto = {
    numero: '',
    data: new Date().toISOString().split('T')[0],
    clienteId: '',
    nomeCliente: '',
    cognomeCliente: '',
    tipoCliente: 'privato',
    aziendaCliente: '',
    telefonoCliente: '',
    emailCliente: '',
    indirizzoCliente: '',
    cittaCliente: '',
    capCliente: '',
    provinciaCliente: '',
    prodottoId: '',
    nomeProdotto: '',
    descrizione: '',
    misure: '',
    tessuto: '',
    colore: '',
    accessori: '',
    prezzo: '',
    note: '',
    stato: 'bozza'
  };

  const [form, setForm] = useState(formVuoto);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const mappaPreventivoDaDb = (prev) => ({
    numero: prev.numero,
    data: prev.data || new Date().toISOString().split('T')[0],
    clienteId: prev.cliente_id || '',
    nomeCliente: prev.nome_cliente || '',
    cognomeCliente: prev.cognome_cliente || '',
    tipoCliente: prev.tipo_cliente || 'privato',
    aziendaCliente: prev.azienda_cliente || '',
    telefonoCliente: prev.telefono_cliente || '',
    emailCliente: prev.email_cliente || '',
    indirizzoCliente: prev.indirizzo_cliente || '',
    cittaCliente: prev.citta_cliente || '',
    capCliente: prev.cap_cliente || '',
    provinciaCliente: prev.provincia_cliente || '',
    prodottoId: prev.prodotto_id || '',
    nomeProdotto: prev.nome_prodotto || '',
    descrizione: prev.descrizione || '',
    misure: prev.misure || '',
    tessuto: prev.tessuto || '',
    colore: prev.colore || '',
    accessori: prev.accessori || '',
    prezzo: prev.prezzo || '',
    note: prev.note || '',
    stato: prev.stato || 'bozza'
  });

  const handleSelezionaCliente = (e) => {
    const id = e.target.value;
    const cliente = clienti.find(c => c.id === id);
    if (cliente) {
      setForm({
        ...form,
        clienteId: id,
        nomeCliente: cliente.nome || '',
        cognomeCliente: cliente.cognome || '',
        tipoCliente: cliente.tipo || 'privato',
        aziendaCliente: cliente.azienda || '',
        telefonoCliente: cliente.telefono || '',
        emailCliente: cliente.email || '',
        indirizzoCliente: cliente.indirizzo || '',
        cittaCliente: cliente.citta || '',
        capCliente: cliente.cap || '',
        provinciaCliente: cliente.provincia || ''
      });
      setNumeroWhatsApp(cliente.telefono || '');
    } else {
      setForm({
        ...form,
        clienteId: '',
        nomeCliente: '',
        cognomeCliente: '',
        tipoCliente: 'privato',
        aziendaCliente: '',
        telefonoCliente: '',
        emailCliente: '',
        indirizzoCliente: '',
        cittaCliente: '',
        capCliente: '',
        provinciaCliente: ''
      });
      setNumeroWhatsApp('');
    }
  };

  const handleSelezionaProdotto = (e) => {
    const id = e.target.value;
    const prodotto = prodotti.find(p => p.id === id);
    if (prodotto) {
      setForm({
        ...form,
        prodottoId: id,
        nomeProdotto: prodotto.nome,
        descrizione: prodotto.descrizione || '',
        misure: prodotto.misure || '',
        tessuto: prodotto.tessuti ? prodotto.tessuti.split(',')[0].trim() : '',
        colore: prodotto.colori ? prodotto.colori.split(',')[0].trim() : '',
        accessori: '',
        prezzo: prodotto.prezzo || ''
      });
    } else {
      setForm({ ...form, prodottoId: '', nomeProdotto: '' });
    }
  };

  const generaNumero = () => {
    const anno = new Date().getFullYear();
    const progressivo = (preventivi.length + 1).toString().padStart(4, '0');
    return `PRE-${anno}-${progressivo}`;
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, numero: generaNumero() });
    setPreventivoCorrente(null);
    setModalita('form');
    setNumeroWhatsApp('');
    setMessaggio('');
  };

  const handleVedi = (prev) => {
    const mappato = mappaPreventivoDaDb(prev);
    setForm(mappato);
    setPreventivoCorrente(prev.numero);
    setNumeroWhatsApp(mappato.telefonoCliente);
    setModalita('vista');
    setMessaggio('');
  };

  const handleModifica = (prev) => {
    const mappato = mappaPreventivoDaDb(prev);
    setForm(mappato);
    setPreventivoCorrente(prev.numero);
    setNumeroWhatsApp(mappato.telefonoCliente);
    setModalita('form');
    setMessaggio('');
  };

  const handleElimina = (numero) => {
    if (window.confirm('Eliminare definitivamente questo preventivo?')) {
      setSaving(true);
      fetch(`${API_URL}/api/preventivi/${encodeURIComponent(numero)}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          setPreventivi(preventivi.filter(p => p.numero !== numero));
          setSaving(false);
          setModalita('lista');
          setMessaggio('Preventivo eliminato');
          setTimeout(() => setMessaggio(''), 2000);
        })
        .catch(err => {
          setMessaggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const handleSalva = () => {
    if (!form.nomeCliente.trim() && !form.aziendaCliente.trim()) {
      setMessaggio('Selezionare un cliente o inserire il nome');
      return;
    }
    if (!form.nomeProdotto.trim()) {
      setMessaggio('Selezionare un prodotto dall\'archivio');
      return;
    }

    setSaving(true);
    const method = preventivoCorrente ? 'PUT' : 'POST';
    const url = preventivoCorrente
      ? `${API_URL}/api/preventivi/${encodeURIComponent(form.numero)}`
      : `${API_URL}/api/preventivi`;

    const nomeCompleto = form.tipoCliente === 'azienda'
      ? (form.aziendaCliente || form.nomeCliente)
      : `${form.nomeCliente} ${form.cognomeCliente || ''}`.trim();

    const body = {
      numero: form.numero,
      data: form.data,
      clienteId: form.clienteId || null,
      nomeCliente: nomeCompleto,
      cognomeCliente: form.cognomeCliente || null,
      tipoCliente: form.tipoCliente,
      aziendaCliente: form.aziendaCliente || null,
      telefonoCliente: form.telefonoCliente || null,
      emailCliente: form.emailCliente || null,
      indirizzoCliente: form.indirizzoCliente || null,
      cittaCliente: form.cittaCliente || null,
      capCliente: form.capCliente || null,
      provinciaCliente: form.provinciaCliente || null,
      prodottoId: form.prodottoId || null,
      nomeProdotto: form.nomeProdotto,
      descrizione: form.descrizione,
      misure: form.misure,
      tessuto: form.tessuto,
      colore: form.colore,
      accessori: form.accessori,
      prezzo: form.prezzo,
      note: form.note,
      stato: form.stato
    };

    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(res => res.json())
      .then(data => {
        if (data.ok) {
          caricaDati();
          setMessaggio('Preventivo salvato correttamente');
          setSaving(false);
          setTimeout(() => {
            setModalita('lista');
            setMessaggio('');
          }, 1200);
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

  const handleConvertiContratto = (prev) => {
    if (window.confirm('Convertire questo preventivo in contratto?')) {
      setSaving(true);
      const anno = new Date().getFullYear();
      const numeroContratto = `CON-${anno}-${Date.now().toString().slice(-6)}`;
      const nomeCli = prev.nome_cliente || prev.nomeCliente;
      const telCli = prev.telefono_cliente || prev.telefonoCliente;
      const nomeProd = prev.nome_prodotto || prev.nomeProdotto;
      const prodId = prev.prodotto_id || prev.prodottoId;

      const contratto = {
        numeroContratto,
        dataContratto: new Date().toISOString().split('T')[0],
        nomeCliente: nomeCli,
        telefonoCliente: telCli,
        nomeProdotto: nomeProd,
        prodottoId: prodId,
        descrizione: prev.descrizione,
        misure: prev.misure,
        tessuto: prev.tessuto,
        colore: prev.colore,
        accessori: prev.accessori,
        prezzo: prev.prezzo,
        dataConsegna: '',
        condizioniPagamento: '30% all\'ordine, 70% alla consegna',
        garanzia: '24 mesi su struttura e meccanismi, 12 mesi su rivestimento',
        note: prev.note,
        stato: 'bozza'
      };

      fetch(`${API_URL}/api/contratti`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contratto)
      })
