import type { HTMLAttributes } from 'react';
import { Button } from '../Button/Button';
import logo from '../../assets/teatro-lara-logo.png';
import './NavBar.css';

export interface NavBarProps extends HTMLAttributes<HTMLElement> {
  /** Propiedad `With ticket(s)` de Figma: muestra el contador (_Number) sobre el carrito. */
  withTickets?: 'Yes' | 'No';
  /** Número de entradas del carrito (texto de _Number). */
  ticketCount?: number;
  /** Destino del logo. */
  homeHref?: string;
  onMenu?: () => void;
  onGiftCard?: () => void;
  onHelp?: () => void;
  onCart?: () => void;
  /** Estado del menú principal, para `aria-expanded`. */
  menuExpanded?: boolean;
  /** `id` del menú que abre el botón (para `aria-controls`). */
  menuId?: string;
  /** `id` del contenido principal, destino del enlace «Saltar al contenido principal». */
  mainId?: string;
}

/**
 * Barra de navegación superior: saltar al contenido, menú, logo (enlace a inicio), Tarjeta regalo, Ayuda y carrito.
 * Es un `<header>` (banner) con un `<nav aria-label="Principal">`. El número de entradas forma parte
 * del nombre accesible del carrito; los cambios los anuncia quien lo usa en un `role="status"`.
 *
 * @alias Header, Navbar, Navigation, AppBar, Cabecera
 */
export function NavBar({
  withTickets = 'No',
  ticketCount = 0,
  homeHref = '/',
  onMenu,
  onGiftCard,
  onHelp,
  onCart,
  menuExpanded = false,
  menuId = 'menu-principal',
  mainId = 'contenido-principal',
  className,
  ...rest
}: NavBarProps) {
  const hasTickets = withTickets === 'Yes' && ticketCount > 0;
  const cartLabel = hasTickets
    ? `Carrito, ${ticketCount} ${ticketCount === 1 ? 'entrada' : 'entradas'}`
    : 'Carrito, vacío';
  return (
    <header className={['nav-bar', className].filter(Boolean).join(' ')} {...rest}>
      <a href={`#${mainId}`} className="nav-bar__skip">Saltar al contenido principal</a>
      <nav aria-label="Principal" className="nav-bar__nav">
      <div className="nav-bar__start">
        <Button
          variant="Ghost"
          size="L"
          background="On dark"
          type="Icon"
          icon="Menu"
          aria-label="Abrir menú"
          aria-expanded={menuExpanded}
          aria-controls={menuExpanded ? menuId : undefined}
          onClick={onMenu}
        />
        <a href={homeHref} className="nav-bar__logo">
          <img src={logo} alt="Teatro Lara. Ir a inicio" />
        </a>
      </div>
      <div className="nav-bar__end">
        <Button variant="Ghost" size="L" background="On dark" type="Icon + text" icon="Gift" onClick={onGiftCard}>
          Tarjeta regalo
        </Button>
        <Button variant="Ghost" size="L" background="On dark" type="Icon + text" icon="Help" onClick={onHelp}>
          Ayuda
        </Button>
        <span className="nav-bar__divider" aria-hidden="true" />
        <span className="nav-bar__cart">
          <Button variant="Ghost" size="L" background="On dark" type="Icon" icon="Cart" aria-label={cartLabel} onClick={onCart} />
          {hasTickets && (
            <span className="nav-bar__number" aria-hidden="true">
              {ticketCount}
            </span>
          )}
        </span>
      </div>
      </nav>
    </header>
  );
}
