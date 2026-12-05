import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './style.css';
import { db } from './store';
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
if ('storage' in navigator && navigator.storage.persist) void navigator.storage.persist();
void db.open();
