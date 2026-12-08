// Runs automatically on every Netlify form submission (the file name "submission-created" is what Netlify looks for).
// Sends a branded HTML email through Resend (https://resend.com) for the form below.
//
// Netlify environment variables:
//   RESEND_API_KEY  (required)  your Resend API key
//   NOTIFY_EMAIL    (optional)  where to send the email; defaults to CONFIG.defaultTo
//   FROM_EMAIL      (optional)  e.g. "Spark Sweep Ltd. <bookings@yourdomain.com>"; defaults to Resend's test sender

const CONFIG = {
  formName: 'quote',
  brand: 'Spark Sweep Ltd.',
  tagline: 'Junk Removal & Cleaning · Greater Toronto Area',
  title: 'New Quote Request',
  siteUrl: 'https://spark-sweep.netlify.app',
  logoUrl: 'https://spark-sweep.netlify.app/assets/logo-badge.png',
  phone: '(647) 922-5167',
  defaultTo: 'SparkSweepLtd@gmail.com',
  colors: { header: '#0a1c46', accent: '#1f7ff2', accentText: '#ffffff', page: '#eef2f7', ink: '#0f172a', muted: '#64748b', line: '#e2e8f0' },
  // [label, key as posted by the form]
  fields: [['Name','name'],['Phone','phone'],['Email','email'],['Services','services'],['Property Type','property_type'],['Service Address','address'],['Preferred Date','preferred_date'],['Preferred Time','preferred_time'],['Comments','comments']],
  // Shown as a highlighted block instead of a table row
  longFields: ['comments']
};

const esc = (v) => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const isEmpty = (v) => !v || /^\((none|not provided|not specified)\)$/i.test(String(v).trim());

function received(createdAt) {
  const d = createdAt ? new Date(createdAt) : new Date();
  return d.toLocaleString('en-CA', { timeZone: 'America/Toronto', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\ba\.m\./i, 'AM').replace(/\bp\.m\./i, 'PM');
}

function buildHtml(data, createdAt) {
  const c = CONFIG.colors;
  const name = esc(data.name || 'New customer');
  const digits = String(data.phone || '').replace(/\D/g, '');
  const phoneRaw = digits.length === 10 ? '(' + digits.slice(0, 3) + ') ' + digits.slice(3, 6) + '-' + digits.slice(6) : String(data.phone || '');
  const tel = phoneRaw.replace(/[^\d+]/g, '');
  const email = String(data.email || '');

  const btn = (href, label, solid) =>
    '<a href="' + esc(href) + '" style="display:inline-block;padding:11px 20px;margin:0 8px 8px 0;border-radius:8px;font:700 14px Arial,Helvetica,sans-serif;text-decoration:none;' +
    (solid ? 'background:' + c.accent + ';color:' + c.accentText + ';' : 'background:#ffffff;color:' + c.header + ';border:1.5px solid ' + c.header + ';') + '">' + label + '</a>';

  const services = String(data.services || '').split(/,\s*/).filter(Boolean)
    .map((s) => '<span style="display:inline-block;margin:0 6px 6px 0;padding:6px 12px;border-radius:999px;background:' + c.accent + '22;color:' + c.header + ';font:700 13px Arial,Helvetica,sans-serif;border:1px solid ' + c.accent + '66;">' + esc(s) + '</span>')
    .join('');

  const rows = CONFIG.fields
    .filter(([label, key]) => key !== 'name' && key !== 'phone' && key !== 'email' && key !== 'services' && !CONFIG.longFields.includes(key))
    .map(([label, key], i) => {
      const v = data[key];
      const shown = isEmpty(v) ? '<span style="color:#94a3b8;">&mdash;</span>' : esc(v);
      return '<tr><td style="padding:12px 16px;width:38%;background:' + (i % 2 ? '#ffffff' : '#f8fafc') + ';border-bottom:1px solid ' + c.line + ';font:700 12px Arial,Helvetica,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:' + c.muted + ';">' + esc(label) + '</td>' +
             '<td style="padding:12px 16px;background:' + (i % 2 ? '#ffffff' : '#f8fafc') + ';border-bottom:1px solid ' + c.line + ';font:600 15px Arial,Helvetica,sans-serif;color:' + c.ink + ';">' + shown + '</td></tr>';
    }).join('');

  const comments = CONFIG.longFields.map((k) => {
    const v = data[k];
    if (isEmpty(v)) return '';
    const label = (CONFIG.fields.find((x) => x[1] === k) || [k])[0];
    return '<div style="margin-top:22px;"><div style="font:700 12px Arial,Helvetica,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:' + c.muted + ';margin-bottom:8px;">' + esc(label) + '</div>' +
           '<div style="padding:14px 16px;border-left:4px solid ' + c.accent + ';background:#f8fafc;border-radius:0 8px 8px 0;font:400 15px/1.55 Arial,Helvetica,sans-serif;color:' + c.ink + ';white-space:pre-wrap;">' + esc(v) + '</div></div>';
  }).join('');

  return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>' +
  '<body style="margin:0;padding:0;background:' + c.page + ';">' +
  '<div style="display:none;max-height:0;overflow:hidden;opacity:0;">' + name + ' &middot; ' + esc(phoneRaw) + ' &middot; ' + esc(data.services || '') + '</div>' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + c.page + ';"><tr><td align="center" style="padding:24px 12px;">' +
  '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 2px 12px rgba(15,23,42,.08);">' +
    // header
    '<tr><td style="background:' + c.header + ';padding:22px 28px;">' +
      '<table role="presentation" cellpadding="0" cellspacing="0"><tr>' +
      '<td style="padding-right:14px;"><img src="' + esc(CONFIG.logoUrl) + '" width="52" height="52" alt="' + esc(CONFIG.brand) + '" style="display:block;border-radius:50%;border:2px solid ' + c.accent + ';background:#ffffff;"></td>' +
      '<td><div style="font:800 20px Arial,Helvetica,sans-serif;color:#ffffff;letter-spacing:.3px;">' + esc(CONFIG.brand) + '</div>' +
      '<div style="font:400 13px Arial,Helvetica,sans-serif;color:#ffffffb3;margin-top:2px;">' + esc(CONFIG.tagline) + '</div></td>' +
      '</tr></table></td></tr>' +
    '<tr><td style="height:5px;background:' + c.accent + ';font-size:0;line-height:0;">&nbsp;</td></tr>' +
    // title
    '<tr><td style="padding:28px 28px 6px;">' +
      '<div style="font:800 12px Arial,Helvetica,sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:' + c.muted + ';">' + esc(CONFIG.title) + '</div>' +
      '<div style="font:800 28px/1.2 Arial,Helvetica,sans-serif;color:' + c.ink + ';margin-top:6px;">' + name + '</div>' +
      '<div style="font:400 13px Arial,Helvetica,sans-serif;color:' + c.muted + ';margin-top:6px;">Received ' + esc(received(createdAt)) + '</div>' +
    '</td></tr>' +
    // contact card + buttons
    '<tr><td style="padding:18px 28px 4px;">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid ' + c.line + ';border-radius:10px;"><tr><td style="padding:16px 18px;">' +
        '<div style="font:700 12px Arial,Helvetica,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:' + c.muted + ';">Phone</div>' +
        '<div style="font:700 18px Arial,Helvetica,sans-serif;color:' + c.ink + ';margin:3px 0 12px;">' + esc(phoneRaw) + '</div>' +
        '<div style="font:700 12px Arial,Helvetica,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:' + c.muted + ';">Email</div>' +
        '<div style="font:600 15px Arial,Helvetica,sans-serif;color:' + c.ink + ';margin:3px 0 16px;word-break:break-all;">' + esc(email) + '</div>' +
        (tel ? btn('tel:' + tel, 'Call ' + esc(String(data.name || '').split(' ')[0] || 'customer'), true) : '') +
        (email ? btn('mailto:' + email + '?subject=' + encodeURIComponent('Re: your ' + CONFIG.brand + ' request'), 'Reply by email', false) : '') +
      '</td></tr></table>' +
    '</td></tr>' +
    // services
    (services ? '<tr><td style="padding:20px 28px 0;"><div style="font:700 12px Arial,Helvetica,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:' + c.muted + ';margin-bottom:10px;">Services requested</div>' + services + '</td></tr>' : '') +
    // details
    '<tr><td style="padding:14px 28px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ' + c.line + ';border-bottom:0;border-radius:10px;overflow:hidden;">' + rows + '</table>' + comments + '</td></tr>' +
    // footer
    '<tr><td style="padding:26px 28px 28px;"><div style="border-top:1px solid ' + c.line + ';padding-top:16px;font:400 12px/1.6 Arial,Helvetica,sans-serif;color:' + c.muted + ';">' +
      'This request came from the form on <a href="' + esc(CONFIG.siteUrl) + '" style="color:' + c.muted + ';">' + esc(CONFIG.siteUrl.replace(/^https?:\/\//, '')) + '</a>. ' +
      'Hit reply to answer the customer directly.</div></td></tr>' +
  '</table></td></tr></table></body></html>';
}

function buildText(data, createdAt) {
  const lines = [CONFIG.title + ' - ' + (data.name || ''), 'Received ' + received(createdAt), ''];
  CONFIG.fields.forEach(([label, key]) => { if (!isEmpty(data[key])) lines.push(label + ': ' + data[key]); });
  return lines.join('\n');
}

exports.buildHtml = buildHtml;

exports.handler = async (event) => {
  try {
    const payload = JSON.parse(event.body).payload || {};
    if (payload.form_name !== CONFIG.formName) return { statusCode: 200, body: 'ignored' };

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) { console.error('RESEND_API_KEY is not set'); return { statusCode: 200, body: 'not configured' }; }

    const data = payload.data || {};
    const message = {
      from: process.env.FROM_EMAIL || (CONFIG.brand + ' <onboarding@resend.dev>'),
      to: [process.env.NOTIFY_EMAIL || CONFIG.defaultTo],
      subject: data.subject || (CONFIG.title + ' — ' + (data.name || '')),
      html: buildHtml(data, payload.created_at),
      text: buildText(data, payload.created_at)
    };
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(data.email || ''))) message.reply_to = data.email;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(message)
    });
    if (!res.ok) console.error('Resend error', res.status, await res.text());
    return { statusCode: 200, body: 'ok' };
  } catch (err) {
    console.error(err);
    return { statusCode: 200, body: 'error logged' };
  }
};
