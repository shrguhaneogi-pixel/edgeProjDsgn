import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { applyTheme, readResolvedTheme } from './design/theme';
import './styles/app.css';

applyTheme(readResolvedTheme());

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
