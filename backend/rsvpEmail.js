// Sends RSVP emails:
// 1. sendRsvpConfirmation: "event_details" confirmation email to a guest right after their RSVP.
// 2. sendRsvpAdminNotification: English notification email to callewedding27@gmail.com with RSVP details.
const { buildMessage, sendEmail } = require('./scripts/notify');
const templates = require('./scripts/notifyTemplates');

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Returns the message id, or null if email isn't configured (TWILIO_EMAIL_FROM unset).
// Throws on a failed send, so the caller decides how to handle it.
async function sendRsvpConfirmation({ email, names }, env = process.env, fetchFn = fetch) {
  if (!env.TWILIO_EMAIL_FROM) {
    console.warn('RSVP confirmation email skipped: TWILIO_EMAIL_FROM is not set.');
    return null;
  }
  const message = buildMessage(
    { channel: 'email', email, name: names, confirmedNames: names },
    templates.event_details,
    env
  );
  return sendEmail(message, env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN, fetchFn);
}

// Sends an English notification email to the couple (callewedding27@gmail.com) with full reservation details.
async function sendRsvpAdminNotification(rsvpData, env = process.env, fetchFn = fetch) {
  if (!env.TWILIO_EMAIL_FROM) {
    console.warn('RSVP admin notification email skipped: TWILIO_EMAIL_FROM is not set.');
    return null;
  }

  const targetEmail = env.WEDDING_NOTIFICATION_EMAIL || 'callewedding27@gmail.com';
  const {
    email = '',
    attending = [],
    declined = [],
    events = [],
    performance = false,
    phone = '',
    countryCode = '',
    dietaryRestrictions = '',
    song = null,
    songNote = '',
    notifyOptIn = false,
    submittedAt = new Date(),
  } = rsvpData || {};

  const attendingArray = Array.isArray(attending)
    ? attending.filter(Boolean)
    : (attending ? [attending] : []);
  const declinedArray = Array.isArray(declined)
    ? declined.filter(Boolean)
    : (declined ? [declined] : []);

  const attendingCount = attendingArray.length;
  const declinedCount = declinedArray.length;

  let statusSummary = 'RSVP Received';
  let statusBadgeStyle = 'background-color: #f3f4f6; color: #374151;';

  if (attendingCount > 0 && declinedCount > 0) {
    statusSummary = `Attending (${attendingCount}) & Declined (${declinedCount})`;
    statusBadgeStyle = 'background-color: #fef3c7; color: #92400e; border: 1px solid #fde68a;';
  } else if (attendingCount > 0) {
    statusSummary = `Attending (${attendingCount} ${attendingCount === 1 ? 'guest' : 'guests'})`;
    statusBadgeStyle = 'background-color: #d1fae5; color: #065f46; border: 1px solid #a7f3d0;';
  } else if (declinedCount > 0) {
    statusSummary = `Declined (${declinedCount} ${declinedCount === 1 ? 'guest' : 'guests'})`;
    statusBadgeStyle = 'background-color: #fee2e2; color: #991b1b; border: 1px solid #fecaca;';
  }

  const allNames = [...attendingArray, ...declinedArray].join(', ') || email || 'Guest';
  const subject = `Wedding RSVP: ${allNames} - ${statusSummary}`;

  const attendingHtml = attendingArray.length > 0
    ? `<span style="color: #059669; font-weight: 600;">${escapeHtml(attendingArray.join(', '))}</span>`
    : '<span style="color: #9ca3af;">None</span>';

  const declinedHtml = declinedArray.length > 0
    ? `<span style="color: #dc2626; font-weight: 600;">${escapeHtml(declinedArray.join(', '))}</span>`
    : '<span style="color: #9ca3af;">None</span>';

  const eventsText = Array.isArray(events)
    ? (events.length > 0 ? events.join(', ') : 'None / Not specified')
    : (events || 'None / Not specified');

  let formattedPhone = phone ? String(phone).trim() : '';
  if (formattedPhone && countryCode && !formattedPhone.startsWith('+') && !formattedPhone.startsWith(countryCode)) {
    formattedPhone = `${countryCode} ${formattedPhone}`;
  }
  const phoneDisplay = formattedPhone || 'Not provided';

  let songHtml = '<span style="color: #9ca3af;">None</span>';
  if (song) {
    if (typeof song === 'object') {
      const trackName = song.name || '';
      const artist = song.artist || '';
      const trackDetails = [trackName, artist].filter(Boolean).join(' - ');
      const noteHtml = songNote
        ? `<div style="margin-top: 4px; font-size: 13px; color: #4b5563; font-style: italic;">Note: &ldquo;${escapeHtml(songNote)}&rdquo;</div>`
        : '';
      const linkHtml = song.externalUrl
        ? `<div style="margin-top: 4px;"><a href="${escapeHtml(song.externalUrl)}" style="color: #10b981; text-decoration: none; font-size: 12px; font-weight: 500;">Listen on Spotify &rarr;</a></div>`
        : '';
      songHtml = `<div><strong style="color: #111827;">${escapeHtml(trackDetails || 'Song selected')}</strong>${noteHtml}${linkHtml}</div>`;
    } else {
      songHtml = `<div><strong style="color: #111827;">${escapeHtml(String(song))}</strong>` +
        (songNote ? `<div style="margin-top: 4px; font-size: 13px; color: #4b5563; font-style: italic;">Note: &ldquo;${escapeHtml(songNote)}&rdquo;</div>` : '') +
        `</div>`;
    }
  }

  const formattedDate = submittedAt instanceof Date
    ? submittedAt.toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'full', timeStyle: 'short' }) + ' (Eastern)'
    : String(submittedAt);

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>New Wedding RSVP</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f3f4f6; margin: 0; padding: 24px; color: #1f2937;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e5e7eb;">
    
    <div style="background-color: #111827; color: #ffffff; padding: 24px; text-align: center;">
      <h1 style="margin: 0; font-size: 20px; font-weight: 600; letter-spacing: 0.5px;">New Wedding RSVP</h1>
      <p style="margin: 6px 0 0; font-size: 14px; color: #9ca3af;">Kevin &amp; Gabriela's Wedding &bull; June 19, 2027</p>
    </div>

    <div style="padding: 24px;">
      <div style="margin-bottom: 20px;">
        <span style="display: inline-block; padding: 6px 14px; border-radius: 9999px; font-size: 13px; font-weight: 600; ${statusBadgeStyle}">
          ${escapeHtml(statusSummary)}
        </span>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 14px; line-height: 1.6;">
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="padding: 10px 0; color: #6b7280; width: 160px; font-weight: 600; vertical-align: top;">Attending:</td>
          <td style="padding: 10px 0; color: #111827; vertical-align: top;">${attendingHtml}</td>
        </tr>
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="padding: 10px 0; color: #6b7280; font-weight: 600; vertical-align: top;">Declined:</td>
          <td style="padding: 10px 0; color: #111827; vertical-align: top;">${declinedHtml}</td>
        </tr>
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="padding: 10px 0; color: #6b7280; font-weight: 600; vertical-align: top;">Email:</td>
          <td style="padding: 10px 0; color: #111827; vertical-align: top;">
            <a href="mailto:${escapeHtml(email)}" style="color: #2563eb; text-decoration: none; font-weight: 500;">${escapeHtml(email)}</a>
          </td>
        </tr>
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="padding: 10px 0; color: #6b7280; font-weight: 600; vertical-align: top;">Phone:</td>
          <td style="padding: 10px 0; color: #111827; vertical-align: top;">${escapeHtml(phoneDisplay)}</td>
        </tr>
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="padding: 10px 0; color: #6b7280; font-weight: 600; vertical-align: top;">Events:</td>
          <td style="padding: 10px 0; color: #111827; vertical-align: top;">${escapeHtml(eventsText)}</td>
        </tr>
        ${performance ? `
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="padding: 10px 0; color: #6b7280; font-weight: 600; vertical-align: top;">Performance:</td>
          <td style="padding: 10px 0; color: #111827; vertical-align: top;">Yes</td>
        </tr>` : ''}
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="padding: 10px 0; color: #6b7280; font-weight: 600; vertical-align: top;">Dietary Restrictions:</td>
          <td style="padding: 10px 0; color: #111827; vertical-align: top;">${escapeHtml(dietaryRestrictions || 'None')}</td>
        </tr>
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="padding: 10px 0; color: #6b7280; font-weight: 600; vertical-align: top;">Song Request:</td>
          <td style="padding: 10px 0; color: #111827; vertical-align: top;">${songHtml}</td>
        </tr>
        <tr style="border-bottom: 1px solid #f3f4f6;">
          <td style="padding: 10px 0; color: #6b7280; font-weight: 600; vertical-align: top;">SMS Notifications:</td>
          <td style="padding: 10px 0; color: #111827; vertical-align: top;">${notifyOptIn ? 'Yes (Opted In)' : 'No'}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; color: #6b7280; font-weight: 600; vertical-align: top;">Submitted:</td>
          <td style="padding: 10px 0; color: #6b7280; vertical-align: top;">${escapeHtml(formattedDate)}</td>
        </tr>
      </table>
    </div>

    <div style="background-color: #f9fafb; border-top: 1px solid #e5e7eb; padding: 16px 24px; text-align: center; font-size: 12px; color: #9ca3af;">
      This is an automated notification sent to ${escapeHtml(targetEmail)} whenever an RSVP is submitted.
    </div>
  </div>
</body>
</html>`;

  const from = { address: env.TWILIO_EMAIL_FROM };
  if (env.TWILIO_EMAIL_FROM_NAME) from.name = env.TWILIO_EMAIL_FROM_NAME;

  const message = {
    from,
    to: [{ address: targetEmail }],
    content: {
      subject,
      html,
    },
  };

  return sendEmail(message, env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN, fetchFn);
}

module.exports = { sendRsvpConfirmation, sendRsvpAdminNotification, escapeHtml };
