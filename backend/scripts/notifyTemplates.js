// Message templates for backend/scripts/notify.js
//
// Each template has an `sms` function (keep it short, ~160 chars, include opt-out wording)
// and an `email` object with a subject and a plain-text body function.
// Emails are bilingual (English, then Spanish) because the RSVP sheet doesn't store each
// guest's language. Template functions receive { name, siteUrl, sitePassword }. siteUrl comes from
// SITE_URL in .env (no trailing slash), and the RSVP/event page lives at `${siteUrl}/events`.
// sitePassword is REACT_APP_PASSWORD from .env.local, the same one the site's login screen checks.
// Add a template by adding a key here, then run: node scripts/notify.js --template <key>

const DIVIDER = '\n\n----------\n\n';

module.exports = {
  rsvp_reminder: {
    sms: ({ name }) =>
      `Hi ${name}! A friendly reminder to RSVP for Kevin & Gabriela's wedding. Reply STOP to opt out.`,
    email: {
      subject:
        "Please RSVP for Kevin & Gabriela's wedding / Confirma tu asistencia a la boda de Kevin y Gabriela",
      text: ({ name, siteUrl, sitePassword }) =>
        `Hi ${name},\n\n` +
        `We're so excited to celebrate with you on June 19, 2027! If you haven't already, ` +
        `please let us know whether you can join us.\n\n` +
        `RSVP here: ${siteUrl}\n` +
        `Website password: ${sitePassword}\n\n` +
        `If you have any questions, just reply to this email.\n\n` +
        `With love,\nKevin & Gabriela` +
        DIVIDER +
        `Hola ${name},\n\n` +
        `¡Estamos muy emocionados de celebrar contigo el 19 de junio de 2027! Si aún no lo has hecho, ` +
        `por favor avísanos si podrás acompañarnos.\n\n` +
        `Confirma tu asistencia aquí: ${siteUrl}\n` +
        `Contraseña del sitio: ${sitePassword}\n\n` +
        `Si tienes alguna pregunta, solo responde a este correo.\n\n` +
        `Con cariño,\nKevin y Gabriela`,
    },
  },
  event_details: {
    sms: ({ name }) =>
      `Hi ${name}! Event details for Kevin & Gabriela's wedding are now on our website. Reply STOP to opt out.`,
    email: {
      subject:
        "Event details for Kevin & Gabriela's wedding / Detalles de la boda de Kevin y Gabriela",
      text: ({ name, confirmedNames, siteUrl, sitePassword }) =>
        `Hi ${name},\n\n` +
        `Thank you for your RSVP!` +
        (confirmedNames ? ` You have confirmed attendance for ${confirmedNames}.` : '') +
        ` Here are the details for our wedding on Saturday, June 19, 2027:\n\n` +
        `Wedding Mass: 3:00 PM\n` +
        `St. Peter's Roman Catholic Church, Belleville, NJ\n\n` +
        `Reception: 6:00 PM\n` +
        `Il Villaggio, Carlstadt, NJ\n\n` +
        `Our website: ${siteUrl}\n` +
        `Website password: ${sitePassword}\n` +
        `Maps, the registry and more: ${siteUrl}/events\n\n` +
        `You're receiving this because you RSVP'd on our wedding website. ` +
        `If you have any questions, just reply to this email.\n\n` +
        `With love,\nKevin & Gabriela` +
        DIVIDER +
        `Hola ${name},\n\n` +
        `¡Gracias por confirmar tu asistencia!` +
        (confirmedNames ? ` Has confirmado la asistencia de ${confirmedNames}.` : '') +
        ` Estos son los detalles de nuestra boda el sábado 19 de junio de 2027:\n\n` +
        `Misa de Boda: 3:00 PM\n` +
        `St. Peter's Roman Catholic Church, Belleville, NJ\n\n` +
        `Recepción: 6:00 PM\n` +
        `Il Villaggio, Carlstadt, NJ\n\n` +
        `Nuestro sitio web: ${siteUrl}\n` +
        `Contraseña del sitio: ${sitePassword}\n` +
        `Mapas, lista de regalos y más información: ${siteUrl}/events\n\n` +
        `Recibes este correo porque confirmaste tu asistencia en nuestro sitio web de la boda. ` +
        `Si tienes alguna pregunta, solo responde a este correo.\n\n` +
        `Con cariño,\nKevin y Gabriela`,
    },
  },
};
