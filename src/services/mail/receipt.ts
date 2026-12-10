import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Order } from '@/stores/orders';
import { formatPrice } from '@/utils/format';

export interface ReceiptMessage {
  subject: string;
  html: string;
  text: string;
}

interface ReceiptOptions {
  /** Origen público de la tienda, para enlaces e imágenes absolutos (p. ej. https://kinisi.es) */
  origin: string;
}

const STORE_NAME = 'Κίνηση';

/** Escapa texto del usuario o del catálogo antes de meterlo en el HTML del correo. */
export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const absolute = (origin: string, path: string) =>
  /^https?:\/\//.test(path) ? path : `${origin.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;

const orderDate = (iso: string) => format(new Date(iso), "d 'de' MMMM yyyy, HH:mm", { locale: es });

/**
 * Monta el comprobante de compra (asunto, HTML y texto plano).
 * El HTML usa tablas y estilos en línea para verse bien en los clientes de correo.
 */
export function buildReceipt(order: Order, { origin }: ReceiptOptions): ReceiptMessage {
  const subtotal = order.subtotal ?? order.total;
  const shipping = order.shipping ?? 0;
  const name = order.contactName?.trim() || 'cliente';
  const firstName = name.split(' ')[0];
  const orderUrl = absolute(origin, `/orders/${encodeURIComponent(order.id)}`);
  const subject = `Tu pedido ${order.id} en ${STORE_NAME} está confirmado`;

  const rows = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #eee6f7;width:64px;vertical-align:top">
            <img src="${escapeHtml(absolute(origin, item.image))}" alt="" width="56" height="70"
              style="display:block;width:56px;height:70px;object-fit:cover;border-radius:8px" />
          </td>
          <td style="padding:12px;border-bottom:1px solid #eee6f7;vertical-align:top">
            <strong style="color:#1d1029">${escapeHtml(item.name)}</strong><br />
            <span style="color:#6f6380;font-size:13px">Talla ${escapeHtml(item.selectedSize)} · ${item.quantity} × ${formatPrice(item.price)}</span>
          </td>
          <td style="padding:12px 0;border-bottom:1px solid #eee6f7;text-align:right;vertical-align:top;white-space:nowrap;color:#1d1029">
            ${formatPrice(item.price * item.quantity)}
          </td>
        </tr>`,
    )
    .join('');

  const summaryRow = (label: string, value: string, strong = false) => `
        <tr>
          <td style="padding:4px 0;color:${strong ? '#1d1029' : '#6f6380'};${strong ? 'font-weight:700;font-size:16px' : ''}">${label}</td>
          <td style="padding:4px 0;text-align:right;color:#1d1029;${strong ? 'font-weight:700;font-size:16px' : ''}">${value}</td>
        </tr>`;

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f4eff9;font-family:Helvetica,Arial,sans-serif;color:#1d1029">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4eff9;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden">
        <tr>
          <td style="background:#5b2bd1;background:linear-gradient(135deg,#2a0d45,#6a35e0);padding:28px 32px;color:#ffffff">
            <div style="font-size:24px;font-weight:700;letter-spacing:1px">${STORE_NAME}</div>
            <div style="font-size:13px;opacity:0.8">Ropa para bailar · Barcelona</div>
          </td>
        </tr>
        <tr>
          <td style="padding:32px">
            <h1 style="margin:0 0 8px;font-size:22px">¡Gracias por tu compra, ${escapeHtml(firstName)}!</h1>
            <p style="margin:0 0 24px;color:#6f6380;line-height:1.5">
              Hemos recibido tu pedido y ya lo estamos preparando. Este es tu comprobante de compra.
            </p>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f4fc;border-radius:12px;margin-bottom:24px">
              <tr>
                <td style="padding:16px">
                  <span style="color:#6f6380;font-size:12px;text-transform:uppercase;letter-spacing:1px">Pedido</span><br />
                  <strong style="font-size:16px">${escapeHtml(order.id)}</strong>
                </td>
                <td style="padding:16px;text-align:right">
                  <span style="color:#6f6380;font-size:12px;text-transform:uppercase;letter-spacing:1px">Fecha</span><br />
                  <strong style="font-size:14px">${orderDate(order.date)}</strong>
                </td>
              </tr>
            </table>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}
            </table>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px">${summaryRow('Subtotal', formatPrice(subtotal))}${summaryRow('Envío', shipping ? formatPrice(shipping) : 'Gratis')}${summaryRow('Total (IVA incluido)', formatPrice(order.total), true)}
            </table>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;border-top:1px solid #eee6f7">
              <tr>
                <td style="padding-top:16px;vertical-align:top;width:50%">
                  <span style="color:#6f6380;font-size:12px;text-transform:uppercase;letter-spacing:1px">Envío a</span><br />
                  <span style="line-height:1.5">${escapeHtml(name)}<br />${escapeHtml(order.shippingAddress)}${order.phone ? `<br />${escapeHtml(order.phone)}` : ''}</span>
                </td>
                <td style="padding-top:16px;vertical-align:top;width:50%">
                  <span style="color:#6f6380;font-size:12px;text-transform:uppercase;letter-spacing:1px">Pago</span><br />
                  <span>${escapeHtml(order.paymentMethod)}</span>
                </td>
              </tr>
            </table>

            <p style="margin:28px 0 0;text-align:center">
              <a href="${escapeHtml(orderUrl)}" style="display:inline-block;background:#6a35e0;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:999px">Ver mi pedido</a>
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 32px;background:#f8f4fc;color:#6f6380;font-size:12px;line-height:1.5;text-align:center">
            Entrega estimada en 24-48 h · Cambio de talla gratis<br />
            Has recibido este correo porque hiciste un pedido en ${STORE_NAME}.
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    `¡Gracias por tu compra, ${firstName}!`,
    '',
    `Pedido: ${order.id}`,
    `Fecha: ${orderDate(order.date)}`,
    '',
    ...order.items.map(
      (item) =>
        `- ${item.name} (talla ${item.selectedSize}) ${item.quantity} × ${formatPrice(item.price)} = ${formatPrice(item.price * item.quantity)}`,
    ),
    '',
    `Subtotal: ${formatPrice(subtotal)}`,
    `Envío: ${shipping ? formatPrice(shipping) : 'Gratis'}`,
    `Total (IVA incluido): ${formatPrice(order.total)}`,
    '',
    `Envío a: ${name}, ${order.shippingAddress}${order.phone ? `, ${order.phone}` : ''}`,
    `Pago: ${order.paymentMethod}`,
    '',
    `Ver tu pedido: ${orderUrl}`,
  ].join('\n');

  return { subject, html, text };
}
