import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './tokens/tokens.css'

// Este paquete es un sistema de diseño: los componentes se ven y se documentan en Storybook.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main />
  </StrictMode>,
)
