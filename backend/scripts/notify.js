#!/usr/bin/env node
// Sends wedding updates to RSVP'd guests by SMS and/or email (both via Twilio).
// Reads the "RSVPs" sheet (columns written by /rsvp/submit):
//   A Timestamp | B Email | C Attending | D Declined | ... | K Phone E.164 | L Channel | M Notify Opt-In
// and writes each send result to the sheet: column N (SMS) and column O (email).
//
// DRY RUN IS THE DEFAULT. Nothing is sent unless you pass --send.
//
// Usage (from backend/):
//   node scripts/notify.js --template rsvp_reminder                          # dry run, SMS
//   node scripts/notify.js --template rsvp_reminder --channel email          # dry run, email
//   node scripts/notify.js --template rsvp_reminder --channel both --send    # really send both
//   node scripts/notify.js --template rsvp_reminder --test +15551234567 --send     # one SMS, no sheet access
//   node scripts/notify.js --template rsvp_reminder --test me@example.com --send   # one email, no sheet access
//
// Options:
//   --template <key>      required, key in notifyTemplates.js
//   --channel <c>         sms (default) | email | both
//   --audience <a>        attending (default) | declined | all
//   --send                actually send (otherwise dry run)
//   --test <phone|email>  send only to this E.164 number or email; sheet is not read or written
//
// SMS needs "Notify Opt-In = Yes" and a valid phone. Email goes to every guest in the audience
// with an email address (they gave it on the RSVP).
//
// Env (.env at repo root): GOOGLE_SERVICE_ACCOUNT_JSON, GOOGLE_SPREADSHEET_ID,
//   Both:  TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN
//   SMS:   TWILIO_SMS_FROM (or TWILIO_MESSAGING_SERVICE_SID)
//   Email: TWILIO_EMAIL_FROM (an address on your verified domain), TWILIO_EMAIL_FROM_NAME (optional)

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });
// The site password lives in .env.local as REACT_APP_PASSWORD (already-set vars are not overridden)
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env.local') });
const templates = require('./notifyTemplates');

const STATUS_COL = { sms: 'N', email: 'O' };
const SEND_DELAY_MS = 250;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ── Pure helpers (exported for testing) ──────────────────────────────────────

// Returns { recipients, skipped } from raw sheet rows (row 0 is the header).
// A guest can appear twice in `recipients`, once per channel.
function selectRecipients(rows, audience = 'attending', channel = 'sms') {
  const channels = channel === 'both' ? ['sms', 'email'] : [channel];
  const recipients = [];
  const skipped = [];
  const seen = { sms: new Set(), email: new Set() };

  rows.forEach((row, index) => {
    if (index === 0) return; // header
    const sheetRow = index + 1;
    const [, rawEmail = '', attending = '', declined = ''] = row;
    const email = rawEmail.trim();
    const phone = String(row[10] || '').replace(/^'/, '').trim();
    const optIn = (row[12] || '').trim().toLowerCase() === 'yes';
    const name = (attending || declined).trim();

    const inAudience =
      audience === 'all' ||
      (audience === 'attending' && attending.trim()) ||
      (audience === 'declined' && declined.trim());

    for (const ch of channels) {
      const skip = (reason) => skipped.push({ sheetRow, email, channel: ch, reason });
      if (!inAudience) { skip(`not in audience "${audience}"`); continue; }

      if (ch === 'sms') {
        if (!optIn) { skip('no SMS opt-in'); continue; }
        if (!phone || !(row[11] || '').trim()) { skip('no valid phone'); continue; }
        if (seen.sms.has(phone)) { skip('duplicate phone'); continue; }
        seen.sms.add(phone);
        recipients.push({ sheetRow, email, phone, channel: 'sms', name });
      } else {
        if (!EMAIL_RE.test(email)) { skip('no valid email'); continue; }
        const key = email.toLowerCase();
        if (seen.email.has(key)) { skip('duplicate email'); continue; }
        seen.email.add(key);
        recipients.push({ sheetRow, email, phone, channel: 'email', name });
      }
    }
  });

  return { recipients, skipped };
}

// Plain-text template body -> minimal HTML (escaped, newlines kept).
function toHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}

// Builds the provider params for a recipient, or throws if config is missing.
//   sms   -> Twilio messages.create params
//   email -> Twilio Email API (comms.twilio.com/v1/Emails) JSON body
function buildMessage(recipient, template, env = process.env) {
  if (recipient.channel === 'email') {
    if (!env.TWILIO_EMAIL_FROM) throw new Error('Missing env TWILIO_EMAIL_FROM');
    const from = { address: env.TWILIO_EMAIL_FROM };
    if (env.TWILIO_EMAIL_FROM_NAME) from.name = env.TWILIO_EMAIL_FROM_NAME;
    if (!env.SITE_URL) throw new Error('Missing env SITE_URL (your public site, e.g. https://callewedding.com)');
    const siteUrl = env.SITE_URL.replace(/\/+$/, '');
    if (!env.REACT_APP_PASSWORD) throw new Error('Missing env REACT_APP_PASSWORD (the site password, in .env.local)');
    const sitePassword = env.REACT_APP_PASSWORD;
    return {
      from,
      to: [{ address: recipient.email }],
      content: {
        subject: template.email.subject,
        html: toHtml(template.email.text({ ...recipient, siteUrl, sitePassword })),
      },
    };
  }

  const sender = env.TWILIO_MESSAGING_SERVICE_SID
    ? { messagingServiceSid: env.TWILIO_MESSAGING_SERVICE_SID }
    : { from: env.TWILIO_SMS_FROM };
  if (!sender.messagingServiceSid && !sender.from) {
    throw new Error('Missing env TWILIO_SMS_FROM or TWILIO_MESSAGING_SERVICE_SID');
  }
  return { ...sender, to: recipient.phone, body: template.sms(recipient) };
}

// Sends one email via the Twilio Email API using the account SID/auth token (HTTP basic auth).
// Returns an id from the JSON response when there is one, otherwise 'accepted'.
async function sendEmail(payload, accountSid, authToken, fetchFn = fetch) {
  const res = await fetchFn('https://comms.twilio.com/v1/Emails', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const body = await res.text();
  if (res.status < 200 || res.status >= 300) {
    throw new Error(`Twilio Email ${res.status}: ${body.slice(0, 200)}`);
  }
  try {
    const json = JSON.parse(body);
    return json.id || json.sid || json.message_id || 'accepted';
  } catch {
    return 'accepted';
  }
}

function parseArgs(argv) {
  const args = { audience: 'attending', channel: 'sms', send: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--send') args.send = true;
    else if (a === '--template') args.template = argv[++i];
    else if (a === '--audience') args.audience = argv[++i];
    else if (a === '--channel') args.channel = argv[++i];
    else if (a === '--test') args.test = argv[++i];
    else throw new Error(`Unknown argument: ${a}`);
  }
  return args;
}

// ── Main ─────────────────────────────────────────────────────────────────────

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const template = templates[args.template];
  if (!template) {
    throw new Error(`--template is required. Available: ${Object.keys(templates).join(', ')}`);
  }
  if (!['attending', 'declined', 'all'].includes(args.audience)) {
    throw new Error('--audience must be attending, declined or all');
  }
  if (!['sms', 'email', 'both'].includes(args.channel)) {
    throw new Error('--channel must be sms, email or both');
  }

  let recipients;
  let sheets;
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;

  if (args.test) {
    const target = args.test.trim();
    if (target.includes('@')) {
      if (!EMAIL_RE.test(target)) throw new Error('--test email address is not valid');
      recipients = [{ email: target, channel: 'email', name: 'Test' }];
    } else {
      if (!/^\+[1-9]\d{7,14}$/.test(target)) throw new Error('--test must be an E.164 number like +15551234567 or an email');
      recipients = [{ phone: target, channel: 'sms', name: 'Test' }];
    }
    console.log('TEST mode: sheet is not read or written.');
  } else {
    const { google } = require('googleapis');
    const auth = new google.auth.GoogleAuth({
      credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON),
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    sheets = google.sheets({ version: 'v4', auth });
    const res = await sheets.spreadsheets.values.get({ spreadsheetId, range: 'RSVPs!A:O' });
    const { recipients: r, skipped } = selectRecipients(res.data.values || [], args.audience, args.channel);
    recipients = r;
    console.log(`Skipped ${skipped.length}:`);
    skipped.forEach((s) => console.log(`  row ${s.sheetRow} ${s.email} [${s.channel}]: ${s.reason}`));
  }

  const count = (ch) => recipients.filter((r) => r.channel === ch).length;
  console.log(
    `\n${args.send ? 'SENDING' : 'DRY RUN (add --send to send)'}: "${args.template}" to ${count('sms')} SMS + ${count('email')} email recipient(s)`
  );

  let twilioClient;
  if (args.send) {
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      throw new Error('Missing env TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN');
    }
    if (count('sms')) {
      twilioClient = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    }
  }

  const results = [];
  for (const r of recipients) {
    const stamp = new Date().toISOString();
    const to = r.channel === 'email' ? r.email : r.phone;
    try {
      const message = buildMessage(r, template);
      if (!args.send) {
        const preview = r.channel === 'email'
          ? `${message.content.subject} | from ${message.from.address}`
          : message.body;
        console.log(`  [${r.channel}] ${to} ${r.name}: ${preview}`);
        continue;
      }
      const id = r.channel === 'email'
        ? await sendEmail(message, process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
        : (await twilioClient.messages.create(message)).sid;
      console.log(`  sent [${r.channel}] ${to} ${id}`);
      results.push({ channel: r.channel, row: r.sheetRow, text: `${stamp} ${args.template} sent ${id}` });
    } catch (err) {
      console.error(`  FAILED [${r.channel}] ${to}: ${err.message}`);
      results.push({ channel: r.channel, row: r.sheetRow, text: `${stamp} ${args.template} FAILED ${err.message}` });
    }
    if (args.send) await sleep(SEND_DELAY_MS);
  }

  const toWrite = results.filter((x) => x.row);
  if (args.send && sheets && toWrite.length) {
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId,
      requestBody: {
        valueInputOption: 'RAW',
        data: toWrite.map((x) => ({ range: `RSVPs!${STATUS_COL[x.channel]}${x.row}`, values: [[x.text]] })),
      },
    });
    console.log(`\nWrote ${toWrite.length} status entries to columns N (SMS) / O (email).`);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`ERROR: ${err.message}`);
    process.exit(1);
  });
}

module.exports = { selectRecipients, buildMessage, sendEmail, toHtml, parseArgs };
