import { createHmac, createHash, timingSafeEqual } from 'node:crypto';
import { deflateRawSync, inflateRawSync } from 'node:zlib';

export const env = (name, fallback) => {
  const v = process.env[name];
  if (v) return v;
  if (fallback !== undefined) return fallback;
  throw new Error(`Missing environment variable ${name}`);
};

export const escapeHtml = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Trim, collapse runaway whitespace, cap length. Keeps paragraph breaks. */
export const clean = (v, max) => {
  if (typeof v !== 'string') return '';
  return v.replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
};

export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export const isLinkedIn = (s) => /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^\s]+$/i.test(s);

/** Read a JSON or form-encoded body from a Web Request. */
export async function readBody(request) {
  const type = request.headers.get('content-type') || '';
  if (type.includes('application/json')) return (await request.json().catch(() => ({}))) || {};
  const form = await request.formData().catch(() => null);
  return form ? Object.fromEntries(form.entries()) : {};
}

export const wantsJson = (request) => (request.headers.get('accept') || '').includes('application/json');

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

/* ---------- signed approval tokens ---------- */

const b64url = (buf) => Buffer.from(buf).toString('base64url');

export function sign(payload, secret) {
  const data = b64url(deflateRawSync(Buffer.from(JSON.stringify(payload))));
  const sig = createHmac('sha256', secret).update(data).digest('base64url');
  return { data, sig };
}

export function verify(data, sig, secret) {
  if (typeof data !== 'string' || typeof sig !== 'string' || !data || !sig) return null;
  const expected = createHmac('sha256', secret).update(data).digest();
  let given;
  try { given = Buffer.from(sig, 'base64url'); } catch { return null; }
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try { return JSON.parse(inflateRawSync(Buffer.from(data, 'base64url')).toString('utf8')); } catch { return null; }
}

export const shortHash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 10);

/* ---------- Resend ---------- */

export async function sendEmail({ to, subject, html, text, replyTo }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env('FROM_EMAIL', 'Friction Consulting <website@frictionconsulting.com>'),
      to: [to],
      subject,
      html,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

/** Plain, readable email shell. */
export const emailShell = (inner) => `<!doctype html><html><body style="margin:0;background:#F9F7F2;font-family:Arial,Helvetica,sans-serif;color:#1A1A1B">
<div style="max-width:600px;margin:0 auto;padding:28px 24px"><div style="background:#fff;border-top:3px solid #FF9800;padding:28px">${inner}</div>
<p style="font-size:12px;color:#55534E;margin:16px 0 0">Sent by the frictionconsulting.com website.</p></div></body></html>`;

export const row = (label, value) =>
  value ? `<p style="margin:0 0 10px"><strong style="display:block;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#FF9800">${escapeHtml(label)}</strong>${escapeHtml(value)}</p>` : '';

export const paragraphs = (text) =>
  escapeHtml(text).split(/\n\s*\n/).map((p) => `<p style="margin:0 0 12px;line-height:1.6">${p.replace(/\n/g, '<br>')}</p>`).join('');
