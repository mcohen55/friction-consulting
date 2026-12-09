import { readBody, clean, isLinkedIn, wantsJson, json, sendEmail, emailShell, row, paragraphs, env, sign, escapeHtml } from '../lib/util.js';

const RELATIONSHIPS = ['Client', 'Former employer', 'Former colleague', 'Professional contact'];

const done = (request, ok, error) =>
  wantsJson(request)
    ? json(ok ? { ok: true } : { error }, ok ? 200 : 400)
    : ok
      ? Response.redirect(new URL('/recommend?sent=1', request.url), 303)
      : new Response(`${error} Please go back and try again.`, { status: 400 });

export async function POST(request) {
  const b = await readBody(request);
  if (clean(b.website, 200)) return done(request, true); // honeypot

  const rec = {
    name: clean(b.name, 120),
    jobTitle: clean(b.jobTitle, 120),
    company: clean(b.company, 160),
    relationship: RELATIONSHIPS.includes(b.relationship) ? b.relationship : '',
    linkedin: clean(b.linkedin, 300),
    text: clean(b.text, 2500),
  };
  if (!rec.name) return done(request, false, 'Please add your name.');
  if (rec.text.length < 20) return done(request, false, 'Please write a few sentences for the recommendation.');
  if (rec.linkedin && !isLinkedIn(rec.linkedin)) return done(request, false, 'The LinkedIn URL should look like https://www.linkedin.com/in/your-name.');
  if (b.permission !== 'yes' && b.permission !== 'on' && b.permission !== true) return done(request, false, 'Please confirm permission to publish.');

  const payload = { ...rec, date: new Date().toISOString() };
  const { data, sig } = sign(payload, env('SIGNING_SECRET'));
  const base = env('SITE_URL', new URL(request.url).origin);
  const reviewUrl = `${base}/api/approve?d=${data}&s=${sig}`;
  const role = [rec.jobTitle, rec.company].filter(Boolean).join(', ');

  try {
    await sendEmail({
      to: env('NOTIFY_EMAIL', 'michael@frictionconsulting.com'),
      subject: `New recommendation from ${rec.name}`,
      html: emailShell(
        `<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 18px">New recommendation to review</h1>` +
          row('Name', rec.name) + row('Title', role) + row('Relationship', rec.relationship) + row('LinkedIn', rec.linkedin) +
          `<div style="margin:16px 0 24px;padding:16px 18px;background:#F9F7F2;border-left:3px solid #FF9800">${paragraphs(rec.text)}</div>` +
          `<a href="${escapeHtml(reviewUrl)}" style="display:inline-block;background:#1A1A1B;color:#F9F7F2;padding:14px 24px;font-weight:bold;text-decoration:none">Approve and publish</a>` +
          `<p style="margin:18px 0 0;font-size:14px;color:#55534E">The button opens a confirmation page, so nothing is published until you confirm there. To reject it, just delete this email.</p>`,
      ),
      text: `New recommendation from ${rec.name}${role ? ` (${role})` : ''}\n\n${rec.text}\n\nApprove and publish: ${reviewUrl}\n\nTo reject it, delete this email.`,
    });
  } catch (err) {
    console.error('recommend send failed', err);
    return done(request, false, 'Sorry, the recommendation couldn’t be sent.');
  }
  return done(request, true);
}

export function GET() {
  return new Response(null, { status: 405, headers: { Allow: 'POST' } });
}
