import React from 'react';
import { Routes, Route } from 'react-router-dom';
import SignQuote from './pages/SignQuote.jsx';
import ShopHome from './pages/ShopHome.jsx';

function App() {
  return (
    <div style={{ minHeight: '100vh' }}>
      <Routes>
        <Route path="/" element={<ShopHome />} />
        <Route path="/sign/:token" element={<SignQuote />} />
        <Route path="/accept/:token" element={<div className="container"><h1>Preventivo accettato. Grazie!</h1></div>} />
      </Routes>
    </div>
  );
}

export default App;
