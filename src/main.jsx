import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from "react-router-dom"
import { ToastContainer } from "react-toastify"
import 'react-toastify/dist/ReactToastify.css'
import './index.css'
import './styles/theme.css'
import App from './App.jsx'

import { AuthProvider } from "./context/AuthContext"

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <App />
        <ToastContainer theme="dark" position="top-right" newestOnTop />
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>
)
