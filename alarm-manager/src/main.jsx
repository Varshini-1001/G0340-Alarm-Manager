import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/oxanium/latin-600.css';
import '@fontsource/oxanium/latin-800.css';
import '@fontsource/saira-semi-condensed/latin-400.css';
import '@fontsource/saira-semi-condensed/latin-500.css';
import '@fontsource/saira-semi-condensed/latin-600.css';
import './styles/global.css';
import './styles/animations.css';
import './styles/home.css';
import './styles/menus.css';
import './styles/game.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
