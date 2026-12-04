// Message templates for backend/scripts/notify.js
//
// Each template has an `sms` function (keep it short, ~160 chars, include opt-out wording)
// and an `email` object with a subject and a plain-text body function.
// Add a template by adding a key here, then run: node scripts/notify.js --template <key>

module.exports = {
  rsvp_reminder: {
    sms: ({ name }) =>
      `Hi ${name}! A friendly reminder to RSVP for Kevin & Gabriela's wedding. Reply STOP to opt out.`,
    email: {
      subject: "Reminder: please RSVP for Kevin & Gabriela's wedding",
      text: ({ name }) =>
        `Hi ${name},\n\nA friendly reminder to RSVP for Kevin & Gabriela's wedding on our website.\n\nWith love,\nKevin & Gabriela`,
    },
  },
  event_details: {
    sms: ({ name }) =>
      `Hi ${name}! Event details for Kevin & Gabriela's wedding are now on our website. Reply STOP to opt out.`,
    email: {
      subject: "Event details for Kevin & Gabriela's wedding",
      text: ({ name }) =>
        `Hi ${name},\n\nThe event details for Kevin & Gabriela's wedding are now on our website.\n\nWith love,\nKevin & Gabriela`,
    },
  },
};
