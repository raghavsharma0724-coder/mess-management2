import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { Toaster } from 'react-hot-toast'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          fontFamily: "'Inter', sans-serif",
          borderRadius: '10px',
          fontSize: '0.9rem',
        },
        success: { iconTheme: { primary: '#34c759', secondary: '#fff' } },
        error:   { iconTheme: { primary: '#ff3b30', secondary: '#fff' } },
      }}
    />
  </React.StrictMode>
)
