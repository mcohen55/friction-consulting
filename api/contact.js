import { readBody, clean, isEmail, wantsJson, json, sendEmail, emailShell, row, paragraphs, env } from '../lib/util.js';

const done = (request, ok, error) =>
  wantsJson(request)
    ? json(ok ? { ok: true } : { error }, ok ? 200 : 400)
    : ok
      ? Response.redirect(new URL('/contact?sent=1', request.url), 303)
      : new Response(`${error} Please go back and try again.`, { status: 400 });

export async function POST(request) {
  const b = await readBody(request);
  if (clean(b.website, 200)) return done(request, true); // honeypot: pretend success

  const name = clean(b.name, 120);
  const email = clean(b.email, 200);
  const company = clean(b.company, 160);
  const phone = clean(b.phone, 40);
  const topic = clean(b.topic, 80);
  const message = clean(b.message, 5000);

  if (!name) return done(request, false, 'Please add your name.');
  if (!isEmail(email)) return done(request, false, 'Please add a valid email address.');
  if (!message) return done(request, false, 'Please tell us a little about what’s happening.');

  try {
    await sendEmail({
      to: env('NOTIFY_EMAIL', 'michael@frictionconsulting.com'),
      replyTo: email,
      subject: `Free call request: ${name}${company ? ` (${company})` : ''}`,
      html: emailShell(
        `<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 18px">New free-call request</h1>` +
          row('Name', name) + row('Company', company) + row('Email', email) + row('Phone', phone) + row('What’s going on', topic) +
          `<strong style="display:block;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#A84E00;margin-top:16px">Message</strong>` +
          paragraphs(message) +
          `<p style="margin:16px 0 0;font-size:14px;color:#55534E">Reply to this email to answer ${name.replace(/[<>]/g, '')} directly.</p>`,
      ),
      text: `New free-call request\n\nName: ${name}\nCompany: ${company}\nEmail: ${email}\nPhone: ${phone}\nWhat's going on: ${topic}\n\n${message}`,
    });
  } catch (err) {
    console.error('contact send failed', err);
    return done(request, false, 'Sorry, the message couldn’t be sent.');
  }
  return done(request, true);
}

export function GET() {
  return new Response(null, { status: 405, headers: { Allow: 'POST' } });
}
