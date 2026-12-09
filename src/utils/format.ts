const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

/** «28,00 €»: con moneda y decimales, para que el precio no sea ambiguo (tampoco para los lectores). */
export const formatPrice = (value: number) => euros.format(value);
