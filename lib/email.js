import { SITE_NAME, absoluteUrl } from '@/lib/site';
import { formatPrice } from '@/utils/formatters';

export const isEmailConfigured = () =>
  Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );

async function sendEmail({ to, subject, html }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, html }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Email provider responded ${res.status}`);
}

const layout = (body) =>
  `<div style="font-family:Georgia,serif;color:#171717;max-width:560px;margin:auto;padding:32px">
  <p style="letter-spacing:.2em;font-size:18px">${SITE_NAME}</p>${body}</div>`;

export function sendPasswordReset(to, token) {
  const url = absoluteUrl(`/reset-password?token=${token}`);
  return sendEmail({
    to,
    subject: `Reset your ${SITE_NAME} password`,
    html: layout(
      `<p>Use the link below within 30 minutes to choose a new password.</p>
       <p><a href="${url}">Choose a new password</a></p>
       <p>If you did not ask for this, you can ignore this email.</p>`
    ),
  });
}

export function sendOrderConfirmation(order) {
  const rows = order.items
    .map(
      (i) =>
        `<li>${i.quantity} × ${esc(i.name)} (${esc(i.selectedSize)}, ${esc(i.selectedColor)}): ${formatPrice(i.price * i.quantity)}</li>`
    )
    .join('');
  return sendEmail({
    to: order.customerEmail,
    subject: `We have received your order ${order.orderNumber}`,
    html: layout(
      `<p>Thank you, ${esc(order.customerName)}. We have received your order <b>${esc(order.orderNumber)}</b>.</p>
       <ul>${rows}</ul>
       <p>Total to pay on delivery: <b>${formatPrice(order.total)}</b></p>
       <p>Delivering to: ${esc(order.shippingAddress)}</p>
       <p><a href="${absoluteUrl('/track-order')}">Track your order</a></p>`
    ),
  });
}
