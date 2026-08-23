/*
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
createRoot(document.getElementById('root')).render(<App />);
*/

import React from 'react';
import ReactDOM  from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import AuthProvider from './context/authContext.jsx';
import './css/styles.css'


ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <AuthProvider>
            <App/>
        </AuthProvider>
    </React.StrictMode>
);

