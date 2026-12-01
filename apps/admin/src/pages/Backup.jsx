import React, { useState, useRef } from 'react';

const API_BASE = '/api/admin';
const AUTH_HEADERS = {
  'Authorization': 'Basic ' + btoa('admin:AcquA'),
  'Content-Type': 'application/json'
};

export default function Backup() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ message: '', type: '' });
  const fileInputRef = useRef(null);

  const handleDownloadBackup = async () => {
    setLoading(true);
    setStatus({ message: 'Generazione backup in corso...', type: 'info' });
    
    try {
      const res = await fetch(`${API_BASE}/backup`, { headers: AUTH_HEADERS });
      if (res.ok) {
        const data = await res.json();
        const jsonString = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        const date = new Date().toISOString().split('T')[0];
        a.download = `sofa-crm-backup-${date}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        setStatus({ message: 'Backup scaricato con successo.', type: 'success' });
      } else {
        setStatus({ message: 'Errore durante il download del backup.', type: 'error' });
      }
    } catch (err) {
      console.error('Errore backup:', err);
      setStatus({ message: 'Errore di connessione durante il backup.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreBackup = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const confirmRestore = window.confirm(
      'ATTENZIONE: Il ripristino sovrascriverà tutti i dati attuali nel database. Questa operazione non può essere annullata. Continuare?'
    );

    if (!confirmRestore) {
      fileInputRef.current.value = '';
      return;
    }

    setLoading(true);
    setStatus({ message: 'Ripristino in corso... Non chiudere la pagina.', type: 'info' });

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      
      const res = await fetch(`${API_BASE}/restore`, {
        method: 'POST',
        headers: AUTH_HEADERS,
        body: JSON.stringify(data)
      });

      if (res.ok) {
        setStatus({ message: 'Database ripristinato con successo.', type: 'success' });
      } else {
        setStatus({ message: 'Errore durante il ripristino dei dati.', type: 'error' });
      }
    } catch (err) {
      console.error('Errore ripristino:', err);
      setStatus({ message: 'File di backup non valido o errore di connessione.', type: 'error' });
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div style={{ maxWidth: '800px' }}>
      <h2>Backup e Ripristino</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Gestisci la sicurezza dei tuoi dati. Scarica una copia completa del database o ripristina un backup precedente.
      </p>

      {status.message && (
        <div style={{ 
          padding: '1rem', 
          marginBottom: '2rem', 
          border: '1px solid var(--border-color)',
          background: status.type === 'success' ? '#f0f0f0' : status.type === 'error' ? '#fff0f0' : 'var(--bg-secondary)',
          color: status.type === 'error' ? '#d32f2f' : 'var(--text-primary)'
        }}>
          {status.message}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        
        {/* Sezione Esportazione */}
        <div style={{ padding: '2rem', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
          <h3 style={{ fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
            Esportazione Dati
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.5' }}>
            Scarica un file JSON contenente tutti i clienti, prodotti, preventivi, contratti e appuntamenti.
          </p>
          <button 
            onClick={handleDownloadBackup} 
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? 'Elaborazione...' : 'Scarica Backup Totale'}
          </button>
        </div>

        {/* Sezione Ripristino */}
        <div style={{ padding: '2rem', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
          <h3 style={{ fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
            Ripristino Dati
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: '1.5' }}>
            Carica un file di backup JSON precedentemente scaricato per ripristinare il database.
          </p>
          <input 
            type="file" 
            ref={fileInputRef}
            accept=".json" 
            onChange={handleRestoreBackup} 
            disabled={loading}
            style={{ marginBottom: '1rem' }}
          />
          <p style={{ fontSize: '0.75rem', color: '#d32f2f' }}>
            Nota: Il ripristino cancellerà i dati attuali e li sostituirà con quelli del file.
          </p>
        </div>

      </div>

      <div style={{ marginTop: '3rem', padding: '1.5rem', border: '1px solid var(--border-color)' }}>
        <h4 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
          Informazioni di Sicurezza
        </h4>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          I backup vengono salvati localmente sul tuo dispositivo. Si consiglia di eseguire un backup completo almeno una volta a settimana o prima di effettuare modifiche sostanziali al catalogo o all'anagrafica clienti. Il file JSON contiene tutti i dati sensibili dell'azienda e dei clienti: conservarlo in un luogo sicuro.
        </p>
      </div>
    </div>
  );
}
