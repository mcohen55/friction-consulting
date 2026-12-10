import { verify, env, escapeHtml, readBody, shortHash, paragraphs } from '../lib/util.js';

const MAX_AGE_DAYS = 90;

const page = (title, inner, status = 200) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(title)} | Friction Consulting</title>
<style>body{margin:0;background:#F9F7F2;color:#1A1A1B;font:17px/1.6 Inter,system-ui,sans-serif}main{max-width:680px;margin:0 auto;padding:56px 24px}
h1{font-family:Fraunces,Georgia,serif;font-weight:600;font-size:34px;line-height:1.15;margin:0 0 16px}.card{background:#fff;border-top:3px solid #FF9800;padding:24px;margin:24px 0}
.meta{color:#55534E;font-size:15px;margin:0 0 4px}button{min-height:52px;padding:0 28px;background:#1A1A1B;color:#F9F7F2;border:0;font:inherit;font-weight:600;cursor:pointer}
button:focus-visible,a:focus-visible{outline:2px solid #1A1A1B;outline-offset:3px}a{color:#FF9800}</style></head><body><main>${inner}</main></body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } },
  );

function check(d, s) {
  const rec = verify(d, s, env('SIGNING_SECRET'));
  if (!rec || typeof rec.text !== 'string' || typeof rec.date !== 'string') return { error: 'This approval link isn’t valid. It may have been copied incompletely.' };
  if (Date.now() - Date.parse(rec.date) > MAX_AGE_DAYS * 864e5) return { error: `This approval link is more than ${MAX_AGE_DAYS} days old and has expired.` };
  return { rec };
}

const preview = (rec) => {
  const role = [rec.jobTitle, rec.company].filter(Boolean).join(', ');
  return `<div class="card">${paragraphs(rec.text)}<p class="meta"><strong>${escapeHtml(rec.name)}</strong>${role ? ` · ${escapeHtml(role)}` : ''}</p>${rec.relationship ? `<p class="meta">${escapeHtml(rec.relationship)}</p>` : ''}</div>`;
};

/** GET shows a confirmation page, so email link scanners can't publish anything by prefetching. */
export function GET(request) {
  const url = new URL(request.url);
  const d = url.searchParams.get('d') || '';
  const s = url.searchParams.get('s') || '';
  const { rec, error } = check(d, s);
  if (error) return page('Link not valid', `<h1>Link not valid</h1><p>${escapeHtml(error)}</p>`, 400);
  return page(
    'Approve recommendation',
    `<h1>Publish this recommendation?</h1><p>It will appear in the testimonials on the Friction Consulting homepage a minute or two after you confirm.</p>${preview(rec)}
<form method="post"><input type="hidden" name="d" value="${escapeHtml(d)}"><input type="hidden" name="s" value="${escapeHtml(s)}"><button type="submit">Approve and publish</button></form>
<p class="meta" style="margin-top:20px">To reject it, just close this page and delete the email.</p>`,
  );
}

export async function POST(request) {
  const b = await readBody(request);
  const d = String(b.d || '');
  const { rec, error } = check(d, String(b.s || ''));
  if (error) return page('Link not valid', `<h1>Link not valid</h1><p>${escapeHtml(error)}</p>`, 400);

  const repo = env('GITHUB_REPO', 'mcohen55/friction-consulting');
  const branch = env('GITHUB_BRANCH', 'main');
  const path = `src/content/recommendations/rec-${rec.date.slice(0, 10)}-${shortHash(d)}.json`;
  const api = `https://api.github.com/repos/${repo}/contents/${path}`;
  const headers = {
    Authorization: `Bearer ${env('GITHUB_TOKEN')}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'frictionconsulting-site',
  };

  const existing = await fetch(`${api}?ref=${branch}`, { headers });
  if (existing.ok) {
    return page('Already published', `<h1>Already published</h1><p>This recommendation is already on the site.</p><p><a href="/">View the homepage</a></p>`);
  }

  const file = {
    text: rec.text,
    ...(rec.name && { name: rec.name }),
    ...(rec.jobTitle && { jobTitle: rec.jobTitle }),
    ...(rec.company && { company: rec.company }),
    ...(rec.relationship && { relationship: rec.relationship }),
    ...(rec.linkedin && { linkedin: rec.linkedin }),
    date: rec.date,
  };
  const put = await fetch(api, {
    method: 'PUT',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `Publish recommendation from ${rec.name}`,
      content: Buffer.from(JSON.stringify(file, null, 2) + '\n').toString('base64'),
      branch,
    }),
  });
  if (!put.ok) {
    console.error('github commit failed', put.status, (await put.text()).slice(0, 500));
    return page('Couldn’t publish', `<h1>Couldn’t publish</h1><p>GitHub refused the update (status ${put.status}). The access token may have expired. Nothing was published; the link in your email will still work once that’s fixed.</p>`, 502);
  }
  return page(
    'Published',
    `<h1>Approved.</h1><p>The site is rebuilding now. The recommendation will appear on the homepage in a minute or two.</p>${preview(rec)}<p><a href="/">View the homepage</a></p>`,
  );
}
