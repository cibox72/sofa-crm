import React, { useState, useEffect } from 'react';

const API_URL = 'https://workers.dev';

function Contracts() {
  const [contratti, setContratti] = useState([]);
  const [prodotti, setProdotti] = useState([]);
  const [clienti, setClienti] = useState([]);
  const [negozio, setNegozio] = useState({});
  const [modalita, setModalita] = useState('lista');
  const [contrattoCorrente, setContrattoCorrente] = useState(null);
  const [messaggio, setMessaggio] = useState('');
  const [ricerca, setRicerca] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    caricaDati();
  }, []);

  const caricaDati = () => {
    Promise.all([
      fetch(`${API_URL}/api/contratti`).then(r => r.json()),
      fetch(`${API_URL}/api/prodotti`).then(r => r.json()),
      fetch(`${API_URL}/api/clienti`).then(r => r.json()),
      fetch(`${API_URL}/api/negozio`).then(r => r.json())
    ])
      .then(([contr, prod, cli, neg]) => {
        setContratti(contr || []);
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
    numeroContratto: '',
    dataContratto: new Date().toISOString().split('T')[0],
    clienteId: '',
    nomeCliente: '',
    telefonoCliente: '',
    prodottoId: '',
    nomeProdotto: '',
    descrizione: '',
    misure: '',
    tessuto: '',
    colore: '',
    accessori: '',
    prezzo: '',
    dataConsegna: '',
    condizioniPagamento: '30% all\'ordine, 70% alla consegna',
    garanzia: '24 mesi su struttura e meccanismi, 12 mesi su rivestimento',
    note: '',
    stato: 'bozza'
  };

  const [form, setForm] = useState(formVuoto);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessaggio('');
  };

  const mappaContrattoDaDb = (contr) => ({
    numeroContratto: contr.numero_contratto,
    dataContratto: contr.data_contratto || new Date().toISOString().split('T')[0],
    clienteId: '',
    nomeCliente: contr.nome_cliente || '',
    telefonoCliente: contr.telefono_cliente || '',
    prodottoId: contr.prodotto_id || '',
    nomeProdotto: contr.nome_prodotto || '',
    descrizione: contr.descrizione || '',
    misure: contr.misure || '',
    tessuto: contr.tessuto || '',
    colore: contr.colore || '',
    accessori: contr.accessori || '',
    prezzo: contr.prezzo || '',
    dataConsegna: contr.data_consegna || '',
    condizioniPagamento: contr.condizioni_pagamento || '30% all\'ordine, 70% alla consegna',
    garanzia: contr.garanzia || '24 mesi su struttura e meccanismi, 12 mesi su rivestimento',
    note: contr.note || '',
    stato: contr.stato || 'bozza'
  });

  const handleSelezionaCliente = (e) => {
    const id = e.target.value;
    const cliente = clienti.find(c => c.id === id);
    if (cliente) {
      const nomeCompleto = cliente.tipo === 'azienda'
        ? (cliente.azienda || cliente.nome)
        : `${cliente.nome} ${cliente.cognome || ''}`.trim();
      setForm({
        ...form,
        clienteId: id,
        nomeCliente: nomeCompleto,
        telefonoCliente: cliente.telefono || ''
      });
    } else {
      setForm({ ...form, clienteId: '' });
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
        prezzo: prodotto.prezzo || ''
      });
    } else {
      setForm({ ...form, prodottoId: '' });
    }
  };

  const generaNumero = () => {
    const anno = new Date().getFullYear();
    const progressivo = (contratti.length + 1).toString().padStart(4, '0');
    return `CON-${anno}-${progressivo}`;
  };

  const handleNuovo = () => {
    setForm({ ...formVuoto, numeroContratto: generaNumero() });
    setContrattoCorrente(null);
    setModalita('form');
    setMessaggio('');
  };

  const handleVedi = (contr) => {
    setForm(mappaContrattoDaDb(contr));
    setContrattoCorrente(contr.numero_contratto);
    setModalita('vista');
    setMessaggio('');
  };

  const handleModifica = (contr) => {
    setForm(mappaContrattoDaDb(contr));
    setContrattoCorrente(contr.numero_contratto);
    setModalita('form');
    setMessaggio('');
  };

  const handleElimina = (numero) => {
    if (window.confirm('Eliminare definitivamente questo contratto?')) {
      setSaving(true);
      fetch(`${API_URL}/api/contratti/${encodeURIComponent(numero)}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          setContratti(contratti.filter(c => c.numero_contratto !== numero));
          setSaving(false);
          setModalita('lista');
          setMessaggio('Contratto eliminato');
          setTimeout(() => setMessaggio(''), 2000);
        })
        .catch(err => {
          setMessaggio('Errore: ' + err.message);
          setSaving(false);
        });
    }
  };

  const handleSalva = () => {
    if (!form.nomeCliente.trim()) {
      setMessaggio('Inserire il nome del cliente');
      return;
    }
    if (!form.nomeProdotto.trim()) {
      setMessaggio('Inserire il nome del prodotto');
      return;
    }

    setSaving(true);
    const method = contrattoCorrente ? 'PUT' : 'POST';
    const url = contrattoCorrente
      ? `${API_URL}/api/contratti/${encodeURIComponent(form.numeroContratto)}`
      : `${API_URL}/api/contratti`;

    const body = {
      numeroContratto: form.numeroContratto,
      dataContratto: form.dataContratto,
      nomeCliente: form.nomeCliente,
      telefonoCliente: form.telefonoCliente,
      nomeProdotto: form.nomeProdotto,
      prodottoId: form.prodottoId,
      descrizione: form.descrizione,
      misure: form.misure,
      tessuto: form.tessuto,
      colore: form.colore,
      accessori: form.accessori,
      prezzo: form.prezzo,
      dataConsegna: form.dataConsegna,
      condizioniPagamento: form.condizioniPagamento,
      garanzia: form.garanzia,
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
          setMessaggio('Contratto salvato correttamente');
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

  const handleInviaWhatsApp = (contr) => {
    const numero = contr.telefono_cliente || contr.telefonoCliente;
    if (!numero || !numero.trim()) {
      setMessaggio('Numero di telefono non presente');
      return;
    }
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const indirizzoNegozio = negozio.indirizzo
      ? `${negozio.indirizzo}, ${negozio.citta || ''}`.trim()
      : 'Via Cimabue 13, Canicatti (AG)';
    const num = contr.numero_contratto || contr.numeroContratto;
    const cli = contr.nome_cliente || contr.nomeCliente;
    const prod = contr.nome_prodotto || contr.nomeProdotto;

    const messaggioTesto = `Gentile ${cli},\n\n` +
      `Le trasmettiamo il contratto di vendita N. ${num} relativo al modello "${prod}".\n` +
      `Restiamo a disposizione per qualsiasi necessita.\n\n` +
      `Cordiali saluti,\n${nomeNegozio}\n${indirizzoNegozio}`;

    const numeroPulito = numero.replace(/[^0-9]/g, '');
    window.open(`https://wa.me{numeroPulito}?text=${encodeURIComponent(messaggioTesto)}`, '_blank');
  };

  const handleStampaPDF = (contr) => {
    const nomeNegozio = negozio.nome_azienda || 'Piero Di Simone Salotti';
    const indirizzo = negozio.indirizzo
      ? `${negozio.indirizzo}, ${negozio.cap || ''} ${negozio.citta || ''} ${negozio.provincia || ''}`.replace(/\s+/g, ' ').trim()
      : 'Via Cimabue 13, Canicatti (AG)';
    const pIva = negozio.p_iva || '';
    const cf = negozio.codice_fiscale || '';
    const telefono = negozio.telefono || '';
    const email = negozio.email || '';
    const iban = negozio.iban || '';
    const banca = negozio.banca || '';
    const intestatario = negozio.intestatario_conto || nomeNegozio;
    const logo = negozio.logo || '';

    const numero = contr.numero_contratto || contr.numeroContratto;
    const data = contr.data_contratto || contr.dataContratto;
    const nomeCliente = contr.nome_cliente || contr.nomeCliente;
    const telefonoCliente = contr.telefono_cliente || contr.telefonoCliente;
    const nomeProdotto = contr.nome_prodotto || contr.nomeProdotto;
    const prodottoId = contr.prodotto_id || contr.prodottoId;
    const descrizione = contr.descrizione || '';
    const misure = contr.misure || '';
    const tessuto = contr.tessuto || '';
    const colore = contr.colore || '';
    const accessori = contr.accessori || '';
    const prezzo = contr.prezzo || '';
    const dataConsegna = contr.data_consegna || contr.dataConsegna;
    const condizioniPagamento = contr.condizioni_pagamento || contr.condizioniPagamento;
    const garanzia = contr.garanzia || '';
    const note = contr.note || '';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Contratto ${numero}</title>
        <style>
          @page { size: A4; margin: 2cm; }
