import React from 'react';
import { createRoot } from 'react-dom/client';
// Pure UMD core: assigns window.GridmarickLogic / GridmarickData / GridmarickLearn.
import './core/logic.js';
import './core/data.js';
import './core/learn.js';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
