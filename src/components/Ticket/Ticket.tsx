import type { LiHTMLAttributes, Ref } from 'react';
import { Button } from '../Button/Button';
import { SeatsTypes } from '../SeatsTypes/SeatsTypes';
import { formatPrice } from '../../utils/format';
import './Ticket.css';

export interface TicketProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'children'> {
  /** Zona del teatro, por ejemplo «Patio de butacas». */
  zone: string;
  /** Tarifa: cambia el icono SeatsTypes (Price A–D). */
  rate: 'A' | 'B' | 'C' | 'D';
  row: number | string;
  seat: number | string;
  /** Tipo de butaca. */
  seatType?: 'Estándar' | 'Movilidad reducida';
  /** Precio final en euros. */
  price: number;
  /** Se llama al pulsar eliminar. Quien lo usa quita la entrada, mueve el foco al siguiente ticket y anuncia el nuevo total. */
  onDelete?: () => void;
  /** Referencia al botón eliminar, para devolverle el foco. */
  deleteRef?: Ref<HTMLButtonElement>;
}

/**
 * Resumen de una entrada seleccionada. Es un `<li>`: va siempre dentro de una lista
 * `<ul aria-label="Entradas seleccionadas">`.
 *
 * @alias Entrada, TicketCard, CartItem
 */
export function Ticket({
  zone,
  rate,
  row,
  seat,
  seatType = 'Estándar',
  price,
  onDelete,
  deleteRef,
  className,
  ...rest
}: TicketProps) {
  return (
    <li className={['ticket', className].filter(Boolean).join(' ')} {...rest}>
      <div className="ticket__main">
        <div className="ticket__info">
          <p className="ticket__zone">
            <SeatsTypes type={`Price ${rate}`} label={`Tarifa ${rate}`} />
            <span>{zone}</span>
          </p>
          <p className="ticket__location">
            <span className="ticket__field">Fila <strong>{row}</strong></span>
            <span className="ticket__divider" aria-hidden="true" />
            <span className="ticket__field">Asiento <strong>{seat}</strong></span>
            <span className="ticket__divider" aria-hidden="true" />
            <strong className="ticket__field">{seatType}</strong>
          </p>
        </div>
        <Button
          ref={deleteRef}
          variant="Ghost"
          size="M"
          type="Icon"
          icon="Delete"
          aria-label={`Eliminar entrada: ${zone}, fila ${row}, asiento ${seat}`}
          onClick={onDelete}
          className="ticket__delete"
        />
      </div>
      <p className="ticket__price">{formatPrice(price)}</p>
    </li>
  );
}
