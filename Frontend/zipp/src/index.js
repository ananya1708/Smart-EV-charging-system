import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import Root from './root.js'; 
import { AuthProvider } from './useAuthContext.js';
import FaultMonitor from "./components/FaultMonitor.js";

const container = document.getElementById('root');
const rootElement = createRoot(container);

rootElement.render(
  <React.StrictMode>
    <AuthProvider>
      {/* 👇 PASS EMAIL HERE */}
      <FaultMonitor  />

      <Root />
    </AuthProvider>
  </React.StrictMode>
);
