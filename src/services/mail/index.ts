import { emailjsConfig, mailProviderName, receiptEndpoint, type MailProviderName } from '@/config/env';
import type { Order } from '@/stores/orders';
import { readJSON, writeJSON } from '@/utils/storage';
import { isValidEmail } from '@/utils/authErrors';
import { buildReceipt, type ReceiptMessage } from './receipt';

export { buildReceipt } from './receipt';

export interface SendResult {
  /** 'sent': lo aceptó el proveedor; 'simulated': modo demo, no sale ningún correo */
  status: 'sent' | 'simulated';
}

export interface OutboxEntry extends ReceiptMessage {
  to: string;
  orderId: string;
  date: string;
}

/** Bandeja local del modo demo: los últimos correos "enviados" */
export const OUTBOX_KEY = 'kinisi.mail.outbox';
const OUTBOX_LIMIT = 20;
const TIMEOUT_MS = 15000;

async function postJSON(url: string, body: unknown): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(`El servidor de correo respondió ${response.status}${detail ? `: ${detail.slice(0, 200)}` : ''}`);
    }
  } catch (error) {
    if ((error as Error).name === 'AbortError')
      throw new Error('El servidor de correo no respondió a tiempo', { cause: error });
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

const senders: Record<MailProviderName, (to: string, order: Order, message: ReceiptMessage) => Promise<SendResult>> = {
  async emailjs(to, order, message) {
    await postJSON('https://api.emailjs.com/api/v1.0/email/send', {
      service_id: emailjsConfig.serviceId,
      template_id: emailjsConfig.templateId,
      user_id: emailjsConfig.publicKey,
      template_params: {
        to_email: to,
        to_name: order.contactName ?? '',
        subject: message.subject,
        order_id: order.id,
        receipt_html: message.html,
        receipt_text: message.text,
      },
    });
    return { status: 'sent' };
  },

  async http(to, order, message) {
    await postJSON(receiptEndpoint, { to, orderId: order.id, ...message });
    return { status: 'sent' };
  },

  async demo(to, order, message) {
    const outbox = readJSON<OutboxEntry[]>(OUTBOX_KEY, []);
    outbox.unshift({ to, orderId: order.id, date: new Date().toISOString(), ...message });
    writeJSON(OUTBOX_KEY, outbox.slice(0, OUTBOX_LIMIT));
    return { status: 'simulated' };
  },
};

/** Envía el comprobante del pedido al correo indicado con el proveedor configurado. */
export async function sendReceipt(order: Order, to: string, origin = window.location.origin): Promise<SendResult> {
  const recipient = to.trim();
  if (!isValidEmail(recipient)) throw new Error('La dirección de correo no es válida');
  return senders[mailProviderName](recipient, order, buildReceipt(order, { origin }));
}

/** Correo guardado en modo demo para un pedido (el más reciente). */
export const findInOutbox = (orderId: string): OutboxEntry | undefined =>
  readJSON<OutboxEntry[]>(OUTBOX_KEY, []).find((entry) => entry.orderId === orderId);

export const isMailDemo = mailProviderName === 'demo';
