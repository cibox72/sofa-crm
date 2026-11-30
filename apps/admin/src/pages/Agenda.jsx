import React, { useState, useEffect } from 'react';

const API_BASE = '/api/admin';
const AUTH_HEADERS = {
  'Authorization': 'Basic ' + btoa('admin:AcquA'),
  'Content-Type': 'application/json'
};

const HOURS = Array.from({ length: 17 }, (_, i) => i + 8); // 8, 9, 10, ..., 24

export default function Agenda() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [appointments, setAppointments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState({
    customer_id: '', start_time: '09:00', end_time: '10:00', title: '', notes: '', type: 'appuntamento'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [selectedDate]);

  const fetchCustomers = async () => {
    try {
      const res = await fetch(`${API_BASE}/customers`, { headers: AUTH_HEADERS });
      if (res.ok) setCustomers(await res.json());
    } catch (err) {
      console.error('Errore caricamento clienti:', err);
    }
  };

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/appointments?date=${selectedDate}`, { headers: AUTH_HEADERS });
      if (res.ok) setAppointments(await res.json());
    } catch (err) {
      console.error('Errore caricamento appuntamenti:', err);
    } finally {
      setLoading(false);
    }
  };

  const goToPreviousDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() - 1);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const goToNextDay = () => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + 1);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const goToToday = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  const handleTimeSlotClick = (hour) => {
    const startTime = `${String(hour).padStart(2, '0')}:00`;
    const endTime = `${String(hour + 1).padStart(2, '0')}:00`;
    setFormData({ ...formData, start_time: startTime, end_time: endTime });
    setShowForm(true);
    setEditingAppointment(null);
  };

  const handleEditAppointment = (appointment) => {
    setEditingAppointment(appointment);
    setFormData({
      customer_id: appointment.customer_id || '',
      start_time: appointment.start_time,
      end_time: appointment.end_time,
      title: appointment.title,
      notes: appointment.notes || '',
      type: appointment.type || 'appuntamento'
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editingAppointment 
      ? `${API_BASE}/appointments/${editingAppointment.id}`
      : `${API_BASE}/appointments`;
    const method = editingAppointment ? 'PUT' : 'POST';
    
    try {
      const res = await fetch(url, {
        method,
        headers: AUTH_HEADERS,
        body: JSON.stringify({ ...formData, appointment_date: selectedDate })
      });
      
      if (res.ok) {
        setShowForm(false);
        setEditingAppointment(null);
        setFormData({ customer_id: '', start_time: '09:00', end_time: '10:00', title: '', notes: '', type: 'appuntamento' });
        fetchAppointments();
      }
    } catch (err) {
      console.error('Errore salvataggio:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Eliminare questo appuntamento?')) {
      try {
        await fetch(`${API_BASE}/appointments/${id}`, { method: 'DELETE', headers: AUTH_HEADERS });
        fetchAppointments();
      } catch (err) {
        console.error('Errore eliminazione:', err);
      }
    }
  };

  const getAppointmentsAtHour = (hour) => {
    return appointments.filter(a => {
      const startHour = parseInt(a.start_time.split(':')[0]);
      return startHour === hour;
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('it-IT', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Caricamento...</div>;

  return (
    <div style={{ display: 'flex', gap: '2rem' }}>
      {/* Colonna sinistra: Agenda stile cartaceo */}
      <div style={{ flex: 1 }}>
        {/* Header con navigazione date */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '2px solid var(--border-color)' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button className="secondary" onClick={goToPreviousDay}>← Giorno Prec.</button>
            <button className="secondary" onClick={goToToday}>Oggi</button>
            <button className="secondary" onClick={goToNextDay}>Giorno Succ. →</button>
          </div>
          <div style={{ textAlign: 'center' }}>
            <input 
              type="date" 
              value={selectedDate} 
              onChange={e => setSelectedDate(e.target.value)}
              style={{ fontSize: '1.1rem', padding: '0.5rem', textAlign: 'center' }}
            />
            <h2 style={{ margin: '0.5rem 0 0 0', fontSize: '1.5rem' }}>{formatDate(selectedDate)}</h2>
          </div>
          <button onClick={() => setShowForm(true)}>+ Nuovo Appuntamento</button>
        </div>

        {/* Griglia oraria stile agenda cartacea */}
        <div style={{ border: '1px solid var(--border-color)', background: 'var(--bg-primary)' }}>
          {HOURS.map(hour => {
            const hourAppointments = getAppointmentsAtHour(hour);
            const timeString = `${String(hour).padStart(2, '0')}:00`;
            
            return (
              <div 
                key={hour}
                style={{ 
                  display: 'flex', 
                  borderBottom: '1px solid var(--border-color)',
                  minHeight: '60px',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onClick={() => handleTimeSlotClick(hour)}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'var(--bg-primary)'}
              >
                {/* Colonna ora */}
                <div style={{ 
                  width: '80px', 
                  padding: '0.75rem', 
                  borderRight: '1px solid var(--border-color)',
                  fontFamily: 'var(--font-heading)',
                  fontSize: '0.9rem',
                  color: 'var(--text-secondary)',
                  background: 'var(--bg-secondary)',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  {timeString}
                </div>
                
                {/* Area appuntamenti */}
                <div style={{ flex: 1, padding: '0.5rem' }}>
                  {hourAppointments.map(apt => (
                    <div 
                      key={apt.id}
                      onClick={(e) => { e.stopPropagation(); handleEditAppointment(apt); }}
                      style={{ 
                        background: apt.type === 'consegna' ? '#f0f0f0' : '#ffffff',
                        border: '1px solid var(--border-color)',
                        borderLeft: '4px solid var(--accent-color)',
                        padding: '0.5rem 0.75rem',
                        marginBottom: '0.25rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(2px)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                    >
                      <div style={{ fontWeight: '600', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                        {apt.title}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {apt.start_time} - {apt.end_time}
                        {apt.customer_name && ` • ${apt.customer_name} ${apt.customer_surname}`}
                      </div>
                      {apt.notes && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem', fontStyle: 'italic' }}>
                          {apt.notes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Form modale per inserimento/modifica */}
      {showForm && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          background: 'rgba(0,0,0,0.5)', 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{ 
            background: 'var(--bg-primary)', 
            padding: '2rem', 
            width: '100%', 
            maxWidth: '500px',
            border: '1px solid var(--border-color)',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h3 style={{ marginBottom: '1.5rem' }}>
              {editingAppointment ? 'Modifica Appuntamento' : 'Nuovo Appuntamento'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Cliente</label>
                <select value={formData.customer_id} onChange={e => setFormData({...formData, customer_id: e.target.value})}>
                  <option value="">Nessun cliente associato</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.customer_code} - {c.name} {c.surname}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Ora Inizio *</label>
                  <input 
                    type="time" 
                    value={formData.start_time} 
                    onChange={e => setFormData({...formData, start_time: e.target.value})} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Ora Fine *</label>
                  <input 
                    type="time" 
                    value={formData.end_time} 
                    onChange={e => setFormData({...formData, end_time: e.target.value})} 
                    required 
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Titolo *</label>
                <input 
                  type="text" 
                  value={formData.title} 
                  onChange={e => setFormData({...formData, title: e.target.value})} 
                  required 
                  placeholder="Es. Sopralluogo, Consegna, Appuntamento..."
                />
              </div>

              <div className="form-group">
                <label>Tipo</label>
                <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                  <option value="appuntamento">Appuntamento</option>
                  <option value="consegna">Consegna</option>
                  <option value="sopralluogo">Sopralluogo</option>
                </select>
              </div>

              <div className="form-group">
                <label>Note</label>
                <textarea 
                  value={formData.notes} 
                  onChange={e => setFormData({...formData, notes: e.target.value})} 
                  rows="3" 
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit">{editingAppointment ? 'Aggiorna' : 'Salva'}</button>
                <button type="button" className="secondary" onClick={() => setShowForm(false)}>Annulla</button>
                {editingAppointment && (
                  <button 
                    type="button" 
                    onClick={() => { handleDelete(editingAppointment.id); setShowForm(false); }}
                    style={{ color: '#d32f2f', borderColor: '#d32f2f' }}
                  >
                    Elimina
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
