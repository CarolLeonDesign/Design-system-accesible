import { useRef, useState, type HTMLAttributes, type KeyboardEvent, type MouseEvent } from 'react';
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
  /** Se llama al pulsar el botón de menú, y al pulsar Escape con el menú abierto: alterna `menuExpanded`. */
  onMenu?: () => void;
  /** Destino del enlace «Tarjeta regalo». */
  giftCardHref?: string;
  /** Destino del enlace del carrito. */
  cartHref?: string;
  /** Se llama al pulsar «Tarjeta regalo»; con `preventDefault` puedes navegar con tu router. */
  onGiftCard?: (event: MouseEvent<HTMLElement>) => void;
  onHelp?: () => void;
  /** Se llama al pulsar el carrito; con `preventDefault` puedes navegar con tu router. */
  onCart?: (event: MouseEvent<HTMLElement>) => void;
  /** Estado del menú principal, para `aria-expanded`. */
  menuExpanded?: boolean;
  /** `id` del menú que abre el botón (para `aria-controls`). */
  menuId?: string;
  /** `id` del contenido principal, destino del enlace «Saltar al contenido principal». */
  mainId?: string;
}

/**
 * Barra de navegación superior: saltar al contenido, menú (botón), logo (enlace a inicio), Tarjeta regalo (enlace), Ayuda (botón) y carrito (enlace).
 * Es un `<header>` (banner) con un `<nav aria-label="Principal">`. El número de entradas forma parte
 * del nombre accesible del carrito y sus cambios los anuncia la propia barra en un `role="status"`:
 * no los anuncies otra vez. Con el menú abierto, Escape en la barra lo cierra y devuelve el foco al botón;
 * Escape desde dentro del menú es responsabilidad del menú.
 *
 * @alias Header, Navbar, Navigation, AppBar, Cabecera
 */
export function NavBar({
  withTickets = 'No',
  ticketCount = 0,
  homeHref = '/',
  giftCardHref = '/tarjeta-regalo',
  cartHref = '/carrito',
  onMenu,
  onGiftCard,
  onHelp,
  onCart,
  menuExpanded = false,
  menuId = 'menu-principal',
  mainId = 'contenido-principal',
  className,
  onKeyDown,
  ...rest
}: NavBarProps) {
  const hasTickets = withTickets === 'Yes' && ticketCount > 0;
  const cartLabel = hasTickets
    ? `Carrito, ${ticketCount} ${ticketCount === 1 ? 'entrada' : 'entradas'}`
    : 'Carrito, vacío';

  // Aviso del carrito: vacío al montar, y con el nombre nuevo cada vez que cambia
  const [cart, setCart] = useState({ label: cartLabel, message: '' });
  if (cart.label !== cartLabel) setCart({ label: cartLabel, message: cartLabel });

  const menuButton = useRef<HTMLButtonElement>(null);
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.key !== 'Escape' || !menuExpanded || event.defaultPrevented) return;
    event.preventDefault();
    onMenu?.();
    menuButton.current?.focus();
  };

  return (
    <header className={['nav-bar', className].filter(Boolean).join(' ')} onKeyDown={handleKeyDown} {...rest}>
      <a href={`#${mainId}`} className="nav-bar__skip">Saltar al contenido principal</a>
      <nav aria-label="Principal" className="nav-bar__nav">
      <div className="nav-bar__start">
        <Button
          ref={menuButton}
          variant="Ghost"
          size="L"
          background="On dark"
          type="Icon"
          icon="Menu"
          aria-label="Menú"
          aria-expanded={menuExpanded}
          aria-controls={menuExpanded ? menuId : undefined}
          onClick={onMenu}
        />
        <a href={homeHref} className="nav-bar__logo">
          <img src={logo} alt="Teatro Lara. Ir a inicio" />
        </a>
      </div>
      <div className="nav-bar__end">
        <Button variant="Ghost" size="L" background="On dark" type="Icon + text" icon="Gift" href={giftCardHref} onClick={onGiftCard}>
          Tarjeta regalo
        </Button>
        <Button variant="Ghost" size="L" background="On dark" type="Icon + text" icon="Help" onClick={onHelp}>
          Ayuda
        </Button>
        <span className="nav-bar__divider" aria-hidden="true" />
        <span className="nav-bar__cart">
          <Button variant="Ghost" size="L" background="On dark" type="Icon" icon="Cart" aria-label={cartLabel} href={cartHref} onClick={onCart} />
          {hasTickets && (
            <span className="nav-bar__number" aria-hidden="true">
              {ticketCount}
            </span>
          )}
        </span>
      </div>
      </nav>
      {/* La región viva existe desde el principio: así el lector anuncia lo que se escribe en ella */}
      <p role="status" className="sr-only">{cart.message}</p>
    </header>
  );
}
