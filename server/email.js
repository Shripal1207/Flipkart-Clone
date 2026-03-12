/**
 * Order confirmation email. Uses SMTP from env (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM).
 * If not configured, uses Ethereal (fake inbox) in development so you can see the email via preview link.
 */
const nodemailer = require('nodemailer');

let cachedEtherealTransport = null;

function getTransportSync() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  const port = parseInt(process.env.SMTP_PORT, 10) || 587;
  const secure = port === 465;
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

async function getTransport() {
  const sync = getTransportSync();
  if (sync) return { transport: sync, isEthereal: false };
  if (cachedEtherealTransport) return { transport: cachedEtherealTransport, isEthereal: true };
  try {
    const account = await nodemailer.createTestAccount();
    cachedEtherealTransport = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: account.user, pass: account.pass },
    });
    console.log('[Email] Using Ethereal (dev). No real email sent; preview link will be printed after each order.');
    return { transport: cachedEtherealTransport, isEthereal: true };
  } catch (err) {
    console.error('[Email] Ethereal fallback failed:', err.message);
    return null;
  }
}

function buildOrderEmailHtml(options) {
  const { orderNumber, orderDate, totalAmount, items, shippingName, shippingAddress } = options;
  const rows = (items || [])
    .map(
      (i) =>
        `<tr><td>${escapeHtml(i.name)}</td><td>${i.quantity}</td><td>₹${Number(i.price).toLocaleString('en-IN')}</td><td>₹${(i.quantity * i.price).toLocaleString('en-IN')}</td></tr>`
    )
    .join('');
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f5f5f5}</style></head>
<body style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:20px">
  <h2 style="color:#2874f0">Order Confirmation</h2>
  <p>Thank you for your order.</p>
  <p><strong>Order number:</strong> ${escapeHtml(orderNumber)}<br><strong>Date:</strong> ${orderDate}</p>
  <p><strong>Delivery to:</strong><br>${escapeHtml(shippingName)}<br>${escapeHtml(shippingAddress || '')}</p>
  <table style="width:100%;margin:16px 0">
    <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p><strong>Total: ₹${Number(totalAmount).toLocaleString('en-IN')}</strong></p>
  <p style="color:#666;font-size:14px">This is an automated confirmation. For support, please contact us.</p>
</body>
</html>`;
}

function escapeHtml(s) {
  if (s == null) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Send order confirmation email. Returns preview URL when using Ethereal, else null.
 * @param {string} to - Recipient email
 * @param {object} order - { order_number, total_amount, created_at, shipping_* }
 * @param {Array} items - [{ name, quantity, price }]
 * @returns {Promise<string|null>} Ethereal preview URL or null
 */
async function sendOrderConfirmationEmail(to, order, items) {
  const result = await getTransport();
  if (!result) {
    console.log('[Email] No transport. Set SMTP_HOST, SMTP_USER, SMTP_PASS in server/.env for real email.');
    return null;
  }
  const { transport, isEthereal } = result;
  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  const orderDate = order.created_at ? new Date(order.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
  const address = [order.shipping_address, order.shipping_city, order.shipping_state, order.shipping_pincode].filter(Boolean).join(', ');
  const html = buildOrderEmailHtml({
    orderNumber: order.order_number || `#${order.id}`,
    orderDate,
    totalAmount: order.total_amount,
    items: items || [],
    shippingName: order.shipping_name,
    shippingAddress: address,
  });
  const text = `Order ${order.order_number || order.id} confirmed. Total: ₹${Number(order.total_amount).toLocaleString('en-IN')}. Date: ${orderDate}.`;
  try {
    const fromAddr = from ? `Flipkart Clone <${from}>` : 'Flipkart Clone <noreply@example.com>';
    const info = await transport.sendMail({
      from: fromAddr,
      to,
      subject: `Order Confirmation – ${order.order_number || order.id}`,
      text,
      html,
    });
    if (isEthereal) {
      const url = nodemailer.getTestMessageUrl && nodemailer.getTestMessageUrl(info);
      if (url) console.log('[Email] Preview:', url);
      return url || null;
    }
    console.log('[Email] Sent to', to);
    return null;
  } catch (err) {
    console.error('[Email] Failed:', err.message);
    return null;
  }
}

module.exports = { sendOrderConfirmationEmail };
