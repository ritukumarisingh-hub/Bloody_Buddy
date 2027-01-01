import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import NotificationSetup from "./components/NotificationSetup";

const userId = JSON.parse(localStorage.getItem("user"))?._id;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
     {userId && <NotificationSetup userId={userId} />}
      <App />
    </BrowserRouter>
  </StrictMode>,
)
