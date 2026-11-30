import React, { useState, useEffect } from 'react';

const API_BASE = '/api/admin';
const AUTH_HEADERS = {
  'Content-Type': 'application/json',
  'Authorization': 'Basic ' + btoa('admin:AcquA')
};

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formData, setFormData] = useState({
    name: '', surname: '', email: '', phone: '', address: '', city: '', notes: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/customers`, { headers: AUTH_HEADERS });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (err) {
      console.error('Errore caricamento clienti:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editingCustomer 
      ? `${API_BASE}/customers/${editingCustomer.id}`
      : `${API_BASE}/customers`;
    const method = editingCustomer ? 'PUT' : 'POST';
    
    try {
      const res = await fetch(url, {
        method,
        headers: AUTH_HEADERS,
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        setShowForm(false);
        setEditingCustomer(null);
        setFormData({ name: '', surname: '', email: '', phone: '', address: '', city: '', notes: '' });
        fetchCustomers();
      }
    } catch (err) {
      console.error('Errore salvataggio:', err);
    }
  };

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      surname: customer.surname,
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || '',
      city: customer.city || '',
      notes: customer.notes || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Sei sicuro di voler eliminare questo cliente?')) {
      try {
        const res = await fetch(`${API_BASE}/customers/${id}`, {
          method: 'DELETE',
          headers: AUTH_HEADERS
        });
        if (res.ok) fetchCustomers();
      } catch (err) {
        console.error('Errore eliminazione:', err);
      }
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingCustomer(null);
    setFormData({ name: '', surname: '', email: '', phone: '', address: '', city: '', notes: '' });
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem' }}>Caricamento...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Anagrafica Clienti</h2>
        <button onClick={() => { setShowForm(true); resetForm(); }}>
          + Nuovo Cliente
        </button>
      </div>

      {showForm && (
        <div style={{ background: 'var(--bg-secondary)', padding: '2rem', marginBottom: '2rem', border: '1px solid var(--border-color)' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>{editingCustomer ? 'Modifica Cliente' : 'Nuovo Cliente'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Nome *</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Cognome *</label>
                <input 
                  type="text" 
                  value={formData.surname} 
                  onChange={e => setFormData({...formData, surname: e.target.value})} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input 
                  type="email" 
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label>Telefono</label>
                <input 
                  type="tel" 
                  value={formData.phone} 
                  onChange={e => setFormData({...formData, phone: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label>Indirizzo</label>
                <input 
                  type="text" 
                  value={formData.address} 
                  onChange={e => setFormData({...formData, address: e.target.value})} 
                />
              </div>
              <div className="form-group">
                <label>Città</label>
                <input 
                  type="text" 
                  value={formData.city} 
                  onChange={e => setFormData({...formData, city: e.target.value})} 
                />
              </div>
            </div>
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label>Note</label>
              <textarea 
                value={formData.notes} 
                onChange={e => setFormData({...formData, notes: e.target.value})} 
                rows="3" 
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button type="submit">{editingCustomer ? 'Aggiorna' : 'Salva'}</button>
              <button type="button" className="secondary" onClick={resetForm}>Annulla</button>
            </div>
          </form>
        </div>
      )}

      {customers.length === 0 ? (
        <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          Nessun cliente registrato. Clicca "Nuovo Cliente" per iniziare.
        </p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Cognome</th>
              <th>Email</th>
              <th>Telefono</th>
              <th>Città</th>
              <th>Azioni</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(c => (
              <tr key={c.id}>
                <td><strong>{c.customer_code}</strong></td>
                <td>{c.name}</td>
                <td>{c.surname}</td>
                <td>{c.email || '-'}</td>
                <td>{c.phone || '-'}</td>
                <td>{c.city || '-'}</td>
                <td>
                  <button 
                    className="secondary" 
                    onClick={() => handleEdit(c)} 
                    style={{ marginRight: '0.5rem', padding: '0.5rem 1rem', fontSize: '0.75rem' }}
                  >
                    Modifica
                  </button>
                  <button 
                    className="secondary" 
                    onClick={() => handleDelete(c.id)} 
                    style={{ padding: '0.5rem 1rem', fontSize: '0.75rem', color: '#d32f2f', borderColor: '#d32f2f' }}
                  >
                    Elimina
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
