import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';

const API_BASE = '/api/shop';

export default function SignQuote() {
  const { token } = useParams();
  const [quote, setQuote] = useState(null);
  const [signerName, setSignerName] = useState('');
  const [signatureData, setSignatureData] = useState('');
  const [signed, setSigned] = useState(false);
  const [error, setError] = useState('');
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const lastPos = useRef(null);

  useEffect(() => {
    fetchQuote();
  }, [token]);

  const fetchQuote = async () => {
    try {
      const res = await fetch(`${API_BASE}/sign/${token}`);
      if (res.ok) {
        const data = await res.json();
        setQuote(data);
      } else {
        setError('Link non valido o preventivo già firmato.');
      }
    } catch (err) {
      setError('Errore di connessione.');
    }
  };

  // Gestione canvas per firma
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
  }, []);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDraw = (e) => {
    e.preventDefault();
    isDrawing.current = true;
    lastPos.current = getPos(e);
  };

  const draw = (e) => {
    if (!isDrawing.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPos.current = pos;
  };

  const endDraw = (e) => {
    if (e) e.preventDefault();
    isDrawing.current = false;
    const canvas = canvasRef.current;
    setSignatureData(canvas.toDataURL('image/png'));
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSignatureData('');
  };

  const handleSign = async () => {
    if (!signerName.trim()) {
      alert('Inserisci il nome del firmatario.');
      return;
    }
    if (!signatureData) {
      alert('Per favore, apponi la firma.');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/sign/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signature_data: signatureData, signer_name: signerName })
      });
      if (res.ok) {
        const data = await res.json();
        setSigned(true);
      } else {
        setError('Errore durante la firma.');
      }
    } catch (err) {
      setError('Errore di connessione.');
    }
  };

  if (error) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', marginBottom: '1rem' }}>Errore</h1>
        <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
      </div>
    );
  }

  if (signed) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', marginBottom: '1rem' }}>Firma Registrata</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Il preventivo è stato firmato e trasformato in contratto.
        </p>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Riceverai una copia via WhatsApp.
        </p>
      </div>
    );
  }

  if (!quote) {
    return <div className="container" style={{ textAlign: 'center', padding: '4rem' }}>Caricamento...</div>;
  }

  return (
    <div className="container" style={{ maxWidth: '700px', padding: '2rem' }}>
      <header style={{ textAlign: 'center', marginBottom: '3rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', marginBottom: '0.5rem' }}>Firma Preventivo</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Preventivo n. {quote.quote_number}
        </p>
      </header>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>Dati Firmatario</h2>
        <label style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
          Nome e Cognome *
        </label>
        <input 
          type="text" 
          value={signerName} 
          onChange={(e) => setSignerName(e.target.value)} 
          placeholder="Inserisci il tuo nome completo"
        />
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>Apponi la Firma</h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          Firma con il dito (su mobile) o con il mouse nell'area sottostante.
        </p>
        <div style={{ border: '2px solid var(--border-color)', borderRadius: '4px', background: '#fafafa', overflow: 'hidden' }}>
          <canvas
            ref={canvasRef}
            width={600}
            height={200}
            style={{ width: '100%', height: '200px', cursor: 'crosshair', touchAction: 'none' }}
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={endDraw}
          />
        </div>
        <button 
          type="button" 
          className="secondary" 
          onClick={clearSignature}
          style={{ marginTop: '1rem', fontSize: '0.75rem', padding: '0.5rem 1rem' }}
        >
          Cancella Firma
        </button>
      </section>

      <section style={{ 
        padding: '1.5rem', 
        background: 'var(--bg-secondary)', 
        border: '1px solid var(--border-color)', 
        marginBottom: '2rem',
        fontSize: '0.85rem',
        color: 'var(--text-secondary)'
      }}>
        <p style={{ marginBottom: '0.5rem' }}>
          <strong>Conferma:</strong> Firmando questo documento, accetti il preventivo e lo trasformi in contratto vincolante.
        </p>
        <p>
          La firma ha valore legale ai sensi del CAD (Codice Amministrazione Digitale).
        </p>
      </section>

      <button 
        onClick={handleSign}
        style={{ width: '100%', padding: '1rem', fontSize: '1rem' }}
      >
        Firma e Accetta il Preventivo
      </button>
    </div>
  );
}
