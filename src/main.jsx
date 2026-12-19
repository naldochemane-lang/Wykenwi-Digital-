import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { initPwa } from './pwa.js';
import './styles/variables.css';
import './styles/global.css';
import './styles/components.css';
import './styles/prototype.css';

initPwa();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
