// Sends the "event_details" confirmation email to a guest right after their first RSVP.
// Reuses the same message builder and Twilio Email call as backend/scripts/notify.js,
// so the email is identical to the one the bulk script would send.
const { buildMessage, sendEmail } = require('./scripts/notify');
const templates = require('./scripts/notifyTemplates');

// Returns the message id, or null if email isn't configured (TWILIO_EMAIL_FROM unset).
// Throws on a failed send, so the caller decides how to handle it.
async function sendRsvpConfirmation({ email, names }, env = process.env, fetchFn = fetch) {
  if (!env.TWILIO_EMAIL_FROM) {
    console.warn('RSVP confirmation email skipped: TWILIO_EMAIL_FROM is not set.');
    return null;
  }
  const message = buildMessage({ channel: 'email', email, name: names }, templates.event_details, env);
  return sendEmail(message, env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN, fetchFn);
}

module.exports = { sendRsvpConfirmation };
