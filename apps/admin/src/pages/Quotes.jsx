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
  
  const [formData, setFormData] = useState({
    customer_id: '', notes: '',
    delivery_address: '', delivery_city: '', delivery_notes: '',
    product_description: '',
    discount_type: 'none', discount_value: 0, coupon_code: '',
    deposit_amount: 0, deposit_date: '', balance_due_date: ''
  });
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

  const calculateSubtotal = () => items.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0);

  const calculateDiscount = () => {
    const subtotal = calculateSubtotal();
    if (formData.discount_type === 'percent') {
      return subtotal * (parseFloat(formData.discount_value) / 100);
    } else if (formData.discount_type === 'fixed') {
      return parseFloat(formData.discount_value) || 0;
    }
    return 0;
  };

  const calculateFinalTotal = () => calculateSubtotal() - calculateDiscount();

  const calculateBalance = () => {
    const finalTotal = calculateFinalTotal();
    const deposit = parseFloat(formData.deposit_amount) || 0;
    return finalTotal - deposit;
  };

  const handleSave = async () => {
    if (!formData.customer_id || items.length === 0) {
      alert('Seleziona un cliente e aggiungi almeno un prodotto.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/quotes`, {
        method: 'POST',
        headers: AUTH_HEADERS,
        body: JSON.stringify({ 
          ...formData, 
          total_amount: calculateFinalTotal(),
          items,
          payments: formData.deposit_amount > 0 ? [{
            amount: formData.deposit_amount,
            payment_date: formData.deposit_date,
            payment_method: 'acconto',
            notes: 'Acconto preventivo'
          }] : []
        })
      });
      if (res.ok) {
        setShowForm(false);
        resetForm();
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
    const customer = customers.find(c => c.id === quote.customer_id);
    
    // Intestazione su ogni pagina
    const drawHeader = (data) => {
      // Logo (rileva formato automaticamente)
      if (company.logo_url) {
        try {
          const format = company.logo_url.toLowerCase().includes('.png') ? 'PNG' : 'JPEG';
          doc.addImage(company.logo_url, format, 14, 10, 30, 30);
        } catch (e) {}
      }
      
      // Dati aziendali
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(0);
      doc.text(company.company_name || 'Azienda', 50, 15);
      
      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(80);
      doc.text(company.address || '', 50, 20);
      doc.text(`${company.city || ''} - Tel: ${company.phone || ''}`, 50, 25);
      doc.text(`P.IVA: ${company.vat_number || ''}`, 50, 30);
      
      // Linea separatore
      doc.setDrawColor(0);
      doc.setLineWidth(0.5);
      doc.line(14, 35, pageWidth - 14, 35);
      
      // Titolo documento
      const isContract = quote.status === 'contract';
      doc.setFontSize(18);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(0);
      doc.text(isContract ? 'CONTRATTO' : 'PREVENTIVO', pageWidth - 14, 20, { align: 'right' });
      
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text(`${isContract ? 'N.' : 'N.'} ${isContract ? quote.contract_number : quote.quote_number}`, pageWidth - 14, 26, { align: 'right' });
      doc.text(`Data: ${new Date(quote.created_at).toLocaleDateString('it-IT')}`, pageWidth - 14, 31, { align: 'right' });
    };

    // Dati cliente
    let yPos = 50;
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(0);
    doc.text('SPETT.LE CLIENTE:', 14, yPos);
    yPos += 6;
    
    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);
    doc.text(`${customer ? customer.name + ' ' + customer.surname : ''}`, 14, yPos);
    yPos += 5;
    doc.text(customer ? customer.address || '' : '', 14, yPos);
    yPos += 5;
    doc.text(`${customer ? customer.city || '' : ''} - Tel: ${customer ? customer.phone || '' : ''}`, 14, yPos);
    yPos += 10;

    // Indirizzo di consegna
    if (quote.delivery_address) {
      doc.setFont(undefined, 'bold');
      doc.text('INDIRIZZO DI CONSEGNA:', 14, yPos);
      yPos += 6;
      doc.setFont(undefined, 'normal');
      doc.text(quote.delivery_address, 14, yPos);
      yPos += 5;
      doc.text(quote.delivery_city || '', 14, yPos);
      
      // Link Maps (testuale, poiché jsPDF non supporta link cliccabili complessi in tutte le versioni, lo scriviamo)
      if (quote.delivery_city) {
        const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(quote.delivery_address + ' ' + quote.delivery_city)}`;
        doc.setTextColor(0, 0, 255);
        doc.textWithLink('Apri in Maps', 14, yPos + 5, { url: mapsLink });
        doc.setTextColor(0);
      }
      yPos += 15;
    }

    // Descrizione prodotto
    if (quote.product_description) {
      doc.setFont(undefined, 'bold');
      doc.text('DESCRIZIONE PRODOTTO:', 14, yPos);
      yPos += 6;
      doc.setFont(undefined, 'normal');
      const descLines = doc.splitTextToSize(quote.product_description, pageWidth - 28);
      doc.text(descLines, 14, yPos);
      yPos += descLines.length * 5 + 5;
    }

    // Tabella prodotti
    autoTable(doc, {
      startY: yPos,
      head: [['Descrizione', 'Q.tà', 'Prezzo Unit.', 'Sconto', 'Totale']],
      body: quote.items.map(item => [
        item.description,
        item.quantity,
        `EUR ${parseFloat(item.unit_price).toFixed(2)}`,
        `EUR ${parseFloat(item.discount).toFixed(2)}`,
        `EUR ${parseFloat(item.total).toFixed(2)}`
      ]),
      theme: 'grid',
      headStyles: { fillColor: [17, 17, 17], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 9 },
      didDrawPage: drawHeader
    });

    // Totali
    const finalY = doc.lastAutoTable.finalY + 10;
    const subtotal = parseFloat(quote.subtotal || quote.total_amount);
    const discount = parseFloat(quote.discount_amount || 0);
    const finalTotal = parseFloat(quote.final_total || quote.total_amount);
    const deposit = parseFloat(quote.deposit_amount || 0);
    const balance = parseFloat(quote.balance_amount || 0);

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    
    let totalY = finalY;
    doc.text('Subtotale:', pageWidth - 60, totalY);
    doc.text(`EUR ${subtotal.toFixed(2)}`, pageWidth - 14, totalY, { align: 'right' });
    totalY += 6;
    
    if (discount > 0) {
      doc.text(`${quote.discount_type === 'percent' ? 'Sconto ' + quote.discount_value + '%' : 'Sconto'}:`, pageWidth - 60, totalY);
      doc.text(`- EUR ${discount.toFixed(2)}`, pageWidth - 14, totalY, { align: 'right' });
      totalY += 6;
    }
    
    doc.setFont(undefined, 'bold');
    doc.setFontSize(12);
    doc.text('TOTALE:', pageWidth - 60, totalY);
    doc.text(`EUR ${finalTotal.toFixed(2)}`, pageWidth - 14, totalY, { align: 'right' });
    totalY += 10;

    // Acconto e saldo
    if (deposit > 0) {
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text('Acconto versato:', pageWidth - 60, totalY);
      doc.text(`EUR ${deposit.toFixed(2)}`, pageWidth - 14, totalY, { align: 'right' });
      totalY += 6;
      
      doc.setFont(undefined, 'bold');
      doc.text('SALDO RIMANENTE:', pageWidth - 60, totalY);
      doc.text(`EUR ${balance.toFixed(2)}`, pageWidth - 14, totalY, { align: 'right' });
      totalY += 6;
      
      if (quote.balance_due_date) {
        doc.setFont(undefined, 'normal');
        doc.setFontSize(9);
        doc.text(`Da saldare entro: ${new Date(quote.balance_due_date).toLocaleDateString('it-IT')}`, pageWidth - 14, totalY, { align: 'right' });
      }
    }

    // Spazio Firma
    const signatureY = doc.internal.pageSize.getHeight() - 40;
    doc.setDrawColor(0);
    doc.line(pageWidth - 80, signatureY, pageWidth - 14, signatureY);
    doc.setFontSize(8);
    doc.text('Firma del cliente', pageWidth - 47, signatureY + 5, { align: 'center' });

    // Footer su ogni pagina
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(128);
      doc.text(`Pagina ${i} di ${pageCount}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }

    const fileName = quote.status === 'contract' 
      ? `Contratto_${quote.contract_number}.pdf` 
      : `Preventivo_${quote.quote_number}.pdf`;
    doc.save(fileName);
  };

  const resetForm = () => {
    setFormData({
      customer_id: '', notes: '',
      delivery_address: '', delivery_city: '', delivery_notes: '',
      product_description: '',
      discount_type: 'none', discount_value: 0, coupon_code: '',
      deposit_amount: 0, deposit_date: '', balance_due_date: ''
    });
    setItems([]);
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Caricamento...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Preventivi e Contratti</h2>
        <button onClick={() => { setShowForm(true); resetForm(); }}>+ Nuovo Preventivo</button>
      </div>

      {showForm && (
        <div style={{ background: 'var(--bg-secondary)', padding: '2rem', marginBottom: '2rem', border: '1px solid var(--border-color)' }}>
          <h3 style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Nuovo Preventivo Professionale</h3>
          
          {/* Sezione Cliente */}
          <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Dati Cliente</h4>
            <div className="form-group">
              <label>Cliente *</label>
              <select value={formData.customer_id} onChange={e => setFormData({...formData, customer_id: e.target.value})}>
                <option value="">Seleziona un cliente...</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.customer_code} - {c.name} {c.surname}</option>)}
              </select>
            </div>
          </div>

          {/* Sezione Consegna */}
          <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Indirizzo di Consegna</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Via e Numero *</label>
                <input type="text" value={formData.delivery_address} onChange={e => setFormData({...formData, delivery_address: e.target.value})} placeholder="Via Roma 123" />
              </div>
              <div className="form-group">
                <label>Città *</label>
                <input type="text" value={formData.delivery_city} onChange={e => setFormData({...formData, delivery_city: e.target.value})} placeholder="Milano" />
              </div>
            </div>
            <div className="form-group">
              <label>Note di consegna</label>
              <textarea value={formData.delivery_notes} onChange={e => setFormData({...formData, delivery_notes: e.target.value})} rows="2" placeholder="Citofono, piano, istruzioni..." />
            </div>
          </div>

          {/* Sezione Prodotto */}
          <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Descrizione Prodotto</h4>
            <div className="form-group">
              <label>Caratteristiche complete del prodotto</label>
              <textarea 
                value={formData.product_description} 
                onChange={e => setFormData({...formData, product_description: e.target.value})} 
                rows="4" 
                placeholder="Descrivi tutte le caratteristiche: tessuto, colore, dimensioni personalizzate, accessori inclusi, tempi di consegna..."
              />
            </div>
          </div>

          {/* Sezione Prodotti/Items */}
          <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Prodotti e Prezzi</h4>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                <label>Aggiungi Prodotto dal Catalogo</label>
                <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}>
                  <option value="">Seleziona prodotto...</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} - EUR {p.price}</option>)}
                </select>
              </div>
              <button type="button" onClick={addItem} style={{ marginBottom: 0 }}>Aggiungi</button>
            </div>

            {items.length > 0 && (
              <table style={{ marginBottom: '1rem' }}>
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
                      <td><input type="text" value={item.description} onChange={e => updateItem(index, 'description', e.target.value)} style={{width: '100%'}} /></td>
                      <td><input type="number" value={item.quantity} onChange={e => updateItem(index, 'quantity', e.target.value)} style={{width: '100%'}} /></td>
                      <td><input type="number" step="0.01" value={item.unit_price} onChange={e => updateItem(index, 'unit_price', e.target.value)} style={{width: '100%'}} /></td>
                      <td><input type="number" step="0.01" value={item.discount} onChange={e => updateItem(index, 'discount', e.target.value)} style={{width: '100%'}} /></td>
                      <td>EUR {parseFloat(item.total).toFixed(2)}</td>
                      <td><button type="button" className="secondary" onClick={() => removeItem(index)} style={{color: '#d32f2f', borderColor: '#d32f2f', padding: '0.25rem 0.5rem'}}>X</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Sezione Sconti e Pagamenti */}
          <div style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Sconti e Pagamenti</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label>Tipo Sconto</label>
                <select value={formData.discount_type} onChange={e => setFormData({...formData, discount_type: e.target.value})}>
                  <option value="none">Nessuno</option>
                  <option value="percent">Percentuale (%)</option>
                  <option value="fixed">Importo Fisso (EUR)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Valore Sconto</label>
                <input type="number" step="0.01" value={formData.discount_value} onChange={e => setFormData({...formData, discount_value: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Codice Coupon</label>
                <input type="text" value={formData.coupon_code} onChange={e => setFormData({...formData, coupon_code: e.target.value})} placeholder="Opzionale" />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Acconto (EUR)</label>
                <input type="number" step="0.01" value={formData.deposit_amount} onChange={e => setFormData({...formData, deposit_amount: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Data Acconto</label>
                <input type="date" value={formData.deposit_date} onChange={e => setFormData({...formData, deposit_date: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Saldo da versare entro</label>
                <input type="date" value={formData.balance_due_date} onChange={e => setFormData({...formData, balance_due_date: e.target.value})} />
              </div>
            </div>

            {/* Riepilogo calcoli */}
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#fff', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Subtotale:</span>
                <strong>EUR {calculateSubtotal().toFixed(2)}</strong>
              </div>
              {calculateDiscount() > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: '#d32f2f' }}>
                  <span>Sconto:</span>
                  <strong>- EUR {calculateDiscount().toFixed(2)}</strong>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '1.1rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                <span>TOTALE:</span>
                <strong>EUR {calculateFinalTotal().toFixed(2)}</strong>
              </div>
              {parseFloat(formData.deposit_amount) > 0 && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span>Acconto:</span>
                    <strong>EUR {parseFloat(formData.deposit_amount).toFixed(2)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                    <span>SALDO RIMANENTE:</span>
                    <strong>EUR {calculateBalance().toFixed(2)}</strong>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Note */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label>Note aggiuntive</label>
            <textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} rows="3" placeholder="Termini e condizioni, garanzie..." />
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={handleSave}>Salva Preventivo</button>
            <button className="secondary" onClick={() => setShowForm(false)}>Annulla</button>
          </div>
        </div>
      )}

      {/* Lista preventivi */}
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
              <th>Saldo</th>
              <th>Azioni</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map(q => (
              <tr key={q.id}>
                <td><strong>{q.contract_number || q.quote_number}</strong></td>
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
                <td>EUR {parseFloat(q.final_total || q.total_amount).toFixed(2)}</td>
                <td>EUR {parseFloat(q.balance_amount || 0).toFixed(2)}</td>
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
