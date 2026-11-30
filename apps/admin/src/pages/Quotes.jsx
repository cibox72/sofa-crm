import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const API_BASE = '/api/admin';
const AUTH_HEADERS = {
  'Authorization': 'Basic ' + btoa('admin:AcquA'),
  'Content-Type': 'application/json'
};

export default function Quotes() {
  const [quotes, setQuotes] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [company, setCompany] = useState({});
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({ customer_id: '', notes: '' });
  const [items, setItems] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [qRes, cRes, pRes, compRes] = await Promise.all([
        fetch(`${API_BASE}/quotes`, { headers: AUTH_HEADERS }),
        fetch(`${API_BASE}/customers`, { headers: AUTH_HEADERS }),
        fetch(`${API_BASE}/products`, { headers: AUTH_HEADERS }),
        fetch(`${API_BASE}/company`, { headers: AUTH_HEADERS })
      ]);
      if (qRes.ok) setQuotes(await qRes.json());
      if (cRes.ok) setCustomers(await cRes.json());
      if (pRes.ok) setProducts(await pRes.json());
      if (compRes.ok) setCompany(await compRes.json());
    } catch (err) {
      console.error('Errore caricamento dati:', err);
    } finally {
      setLoading(false);
    }
  };

  const addItem = () => {
    const product = products.find(p => p.id === parseInt(selectedProduct));
    if (!product) return;
    setItems([...items, {
      product_id: product.id,
      description: product.name,
      quantity: 1,
      unit_price: product.price,
      discount: 0,
      total: product.price
    }]);
    setSelectedProduct('');
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    const qty = parseFloat(newItems[index].quantity) || 0;
    const price = parseFloat(newItems[index].unit_price) || 0;
    const disc = parseFloat(newItems[index].discount) || 0;
    newItems[index].total = (qty * price) - disc;
    setItems(newItems);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const calculateTotal = () => items.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0);

  const handleSave = async () => {
    if (!formData.customer_id || items.length === 0) {
      alert('Seleziona un cliente e aggiungi almeno un prodotto.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/quotes`, {
        method: 'POST',
        headers: AUTH_HEADERS,
        body: JSON.stringify({ ...formData, total_amount: calculateTotal(), items })
      });
      if (res.ok) {
        setShowForm(false);
        setFormData({ customer_id: '', notes: '' });
        setItems([]);
        fetchData();
      }
    } catch (err) {
      console.error('Errore salvataggio:', err);
    }
  };

  const handleSendWhatsApp = async (quoteId) => {
    try {
      const res = await fetch(`${API_BASE}/quotes/${quoteId}/send-whatsapp`, {
        method: 'POST',
        headers: AUTH_HEADERS
      });
      if (res.ok) {
        const data = await res.json();
        window.open(data.waLink, '_blank');
        fetchData();
      }
    } catch (err) {
      console.error('Errore invio WhatsApp:', err);
    }
  };

  const generatePDF = (quote) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Funzione per disegnare l'intestazione su ogni pagina
    const drawHeader = (data) => {
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(company.company_name || 'Azienda', 14, 15);
      doc.text(company.address || '', 14, 20);
      doc.text(`${company.city || ''} - Tel: ${company.phone || ''}`, 14, 25);
      doc.line(14, 28, pageWidth - 14, 28);
      
      doc.setFontSize(16);
      doc.setTextColor(0);
      doc.text(`Preventivo ${quote.quote_number}`, pageWidth - 14, 20, { align: 'right' });
      doc.setFontSize(10);
      doc.text(`Data: ${new Date(quote.created_at).toLocaleDateString('it-IT')}`, pageWidth - 14, 25, { align: 'right' });
    };

    // Dati cliente
    const customer = customers.find(c => c.id === quote.customer_id);
    doc.setFontSize(12);
    doc.text('Spett.le Cliente:', 14, 40);
    doc.setFontSize(11);
    doc.text(`${customer ? customer.name + ' ' + customer.surname : ''}`, 14, 46);
    doc.text(customer ? customer.address || '' : '', 14, 52);
    doc.text(customer ? customer.city || '' : '', 14, 58);

    // Tabella prodotti
    autoTable(doc, {
      startY: 70,
      head: [['Descrizione', 'Q.tà', 'Prezzo Unit.', 'Sconto', 'Totale']],
      body: quote.items.map(item => [
        item.description,
        item.quantity,
        `€ ${parseFloat(item.unit_price).toFixed(2)}`,
        `€ ${parseFloat(item.discount).toFixed(2)}`,
        `€ ${parseFloat(item.total).toFixed(2)}`
      ]),
      theme: 'grid',
      headStyles: { fillColor: [17, 17, 17], textColor: [255, 255, 255] },
      didDrawPage: drawHeader
    });

    // Totale finale
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text(`Totale: € ${parseFloat(quote.total_amount).toFixed(2)}`, pageWidth - 14, finalY, { align: 'right' });

    doc.save(`Preventivo_${quote.quote_number}.pdf`);
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Caricamento...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Preventivi</h2>
        <button onClick={() => setShowForm(true)}>+ Nuovo Preventivo</button>
      </div>

      {showForm && (
        <div style={{ background: 'var(--bg-secondary)', padding: '2rem', marginBottom: '2rem', border: '1px solid var(--border-color)' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Nuovo Preventivo</h3>
          
          <div className="form-group">
            <label>Cliente *</label>
            <select value={formData.customer_id} onChange={e => setFormData({...formData, customer_id: e.target.value})}>
              <option value="">Seleziona un cliente...</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.customer_code} - {c.name} {c.surname}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label>Aggiungi Prodotto</label>
              <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}>
                <option value="">Seleziona prodotto...</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name} - € {p.price}</option>)}
              </select>
            </div>
            <button type="button" onClick={addItem} style={{ marginBottom: 0 }}>Aggiungi</button>
          </div>

          {items.length > 0 && (
            <table style={{ marginBottom: '1.5rem' }}>
              <thead>
                <tr>
                  <th>Descrizione</th>
                  <th style={{width: '80px'}}>Q.tà</th>
                  <th style={{width: '100px'}}>Prezzo</th>
                  <th style={{width: '100px'}}>Sconto</th>
                  <th style={{width: '100px'}}>Totale</th>
                  <th style={{width: '50px'}}></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index}>
                    <td>{item.description}</td>
                    <td><input type="number" value={item.quantity} onChange={e => updateItem(index, 'quantity', e.target.value)} style={{width: '100%'}} /></td>
                    <td><input type="number" step="0.01" value={item.unit_price} onChange={e => updateItem(index, 'unit_price', e.target.value)} style={{width: '100%'}} /></td>
                    <td><input type="number" step="0.01" value={item.discount} onChange={e => updateItem(index, 'discount', e.target.value)} style={{width: '100%'}} /></td>
                    <td>€ {parseFloat(item.total).toFixed(2)}</td>
                    <td><button type="button" className="secondary" onClick={() => removeItem(index)} style={{color: '#d32f2f', borderColor: '#d32f2f', padding: '0.25rem 0.5rem'}}>X</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div style={{ textAlign: 'right', fontSize: '1.2rem', fontWeight: '600', marginBottom: '1.5rem' }}>
            Totale Preventivo: € {calculateTotal().toFixed(2)}
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={handleSave}>Salva Preventivo</button>
            <button className="secondary" onClick={() => setShowForm(false)}>Annulla</button>
          </div>
        </div>
      )}

      {quotes.length === 0 ? (
        <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Nessun preventivo creato.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Numero</th>
              <th>Cliente</th>
              <th>Data</th>
              <th>Stato</th>
              <th>Totale</th>
              <th>Azioni</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map(q => (
              <tr key={q.id}>
                <td><strong>{q.quote_number}</strong></td>
                <td>{q.customer_name} {q.customer_surname}</td>
                <td>{new Date(q.created_at).toLocaleDateString('it-IT')}</td>
                <td>
                  <span style={{ 
                    background: q.status === 'contract' ? '#111' : q.status === 'sent' ? '#e5e5e5' : '#fff', 
                    color: q.status === 'contract' ? '#fff' : '#111', 
                    padding: '0.25rem 0.5rem', 
                    fontSize: '0.75rem',
                    border: '1px solid #111',
                    textTransform: 'uppercase'
                  }}>
                    {q.status === 'draft' ? 'Bozza' : q.status === 'sent' ? 'Inviato' : 'Contratto'}
                  </span>
                </td>
                <td>€ {parseFloat(q.total_amount).toFixed(2)}</td>
                <td>
                  {q.status === 'draft' && (
                    <button className="secondary" onClick={() => handleSendWhatsApp(q.id)} style={{ marginRight: '0.5rem', padding: '0.5rem', fontSize: '0.75rem' }}>Invia WhatsApp</button>
                  )}
                  <button className="secondary" onClick={() => generatePDF(q)} style={{ padding: '0.5rem', fontSize: '0.75rem' }}>Scarica PDF</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
