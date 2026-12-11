const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { sendRsvpConfirmation, sendRsvpAdminNotification, escapeHtml } = require('./rsvpEmail');

describe('rsvpEmail tests', () => {
  const dummyEnv = {
    TWILIO_ACCOUNT_SID: 'AC_dummy_sid',
    TWILIO_AUTH_TOKEN: 'dummy_token',
    TWILIO_EMAIL_FROM: 'updates@callewedding.com',
    TWILIO_EMAIL_FROM_NAME: 'Kevin & Gabriela',
    SITE_URL: 'https://callewedding.com',
    REACT_APP_PASSWORD: 'secretpassword',
  };

  test('escapeHtml correctly escapes HTML entities', () => {
    assert.equal(escapeHtml('John & Jane <Doe> "Cool" \'Test\''), 'John &amp; Jane &lt;Doe&gt; &quot;Cool&quot; &#039;Test&#039;');
    assert.equal(escapeHtml(null), '');
    assert.equal(escapeHtml(undefined), '');
  });

  test('sendRsvpConfirmation returns null if TWILIO_EMAIL_FROM is not set', async () => {
    const result = await sendRsvpConfirmation({ email: 'guest@example.com', names: 'Jane Doe' }, {});
    assert.equal(result, null);
  });

  test('sendRsvpConfirmation sends email using Twilio API', async () => {
    let capturedUrl = null;
    let capturedOptions = null;

    const mockFetch = async (url, options) => {
      capturedUrl = url;
      capturedOptions = options;
      return {
        status: 200,
        text: async () => JSON.stringify({ id: 'msg_123' }),
      };
    };

    const id = await sendRsvpConfirmation(
      { email: 'guest@example.com', names: 'Jane Doe' },
      dummyEnv,
      mockFetch
    );

    assert.equal(id, 'msg_123');
    assert.equal(capturedUrl, 'https://comms.twilio.com/v1/Emails');
    const body = JSON.parse(capturedOptions.body);
    assert.equal(body.to[0].address, 'guest@example.com');
    assert.equal(body.from.address, 'updates@callewedding.com');
    assert.ok(body.content.html.includes('You have confirmed attendance for Jane Doe.'));
    assert.ok(body.content.html.includes('Has confirmado la asistencia de Jane Doe.'));
;   });

  test('sendRsvpAdminNotification returns null if TWILIO_EMAIL_FROM is not set', async () => {
    const result = await sendRsvpAdminNotification(
      { email: 'guest@example.com', attending: ['Jane Doe'] },
      {}
    );
    assert.equal(result, null);
  });

  test('sendRsvpAdminNotification sends notification to callewedding27@gmail.com with attending details', async () => {
    let capturedUrl = null;
    let capturedOptions = null;

    const mockFetch = async (url, options) => {
      capturedUrl = url;
      capturedOptions = options;
      return {
        status: 200,
        text: async () => JSON.stringify({ id: 'admin_msg_456' }),
      };
    };

    const rsvpData = {
      email: 'guest@example.com',
      attending: ['Jane Doe', 'John Doe'],
      declined: [],
      events: ['Wedding Mass', 'Wedding Reception'],
      performance: true,
      phone: '9735551234',
      countryCode: '+1',
      dietaryRestrictions: 'Vegetarian, nut allergy',
      song: {
        name: 'Levitating',
        artist: 'Dua Lipa',
        externalUrl: 'https://open.spotify.com/track/463CkQjx2Zk1yXoBuEVne9',
      },
      songNote: 'Play this during dancing!',
      notifyOptIn: true,
      submittedAt: new Date('2027-01-15T14:30:00Z'),
    };

    const id = await sendRsvpAdminNotification(rsvpData, dummyEnv, mockFetch);

    assert.equal(id, 'admin_msg_456');
    assert.equal(capturedUrl, 'https://comms.twilio.com/v1/Emails');
    const body = JSON.parse(capturedOptions.body);

    assert.deepEqual(body.to, [{ address: 'callewedding27@gmail.com' }]);
    assert.equal(body.from.address, 'updates@callewedding.com');
    assert.equal(body.from.name, 'Kevin & Gabriela');
    assert.equal(body.content.subject, 'Wedding RSVP: Jane Doe, John Doe - Attending (2 guests)');

    const html = body.content.html;
    assert.ok(html.includes('Jane Doe, John Doe'));
    assert.ok(html.includes('guest@example.com'));
    assert.ok(html.includes('+1 9735551234'));
    assert.ok(html.includes('Wedding Mass, Wedding Reception'));
    assert.ok(html.includes('Vegetarian, nut allergy'));
    assert.ok(html.includes('Levitating - Dua Lipa'));
    assert.ok(html.includes('Play this during dancing!'));
    assert.ok(html.includes('https://open.spotify.com/track/463CkQjx2Zk1yXoBuEVne9'));
    assert.ok(html.includes('Yes (Opted In)'));
    assert.ok(html.includes('callewedding27@gmail.com'));
  });

  test('sendRsvpAdminNotification supports custom WEDDING_NOTIFICATION_EMAIL', async () => {
    let capturedOptions = null;
    const mockFetch = async (url, options) => {
      capturedOptions = options;
      return { status: 200, text: async () => JSON.stringify({ id: 'msg_789' }) };
    };

    const customEnv = {
      ...dummyEnv,
      WEDDING_NOTIFICATION_EMAIL: 'custom-wedding@example.com',
    };

    await sendRsvpAdminNotification(
      {
        email: 'guest@example.com',
        attending: [],
        declined: ['Declining Guest'],
      },
      customEnv,
      mockFetch
    );

    const body = JSON.parse(capturedOptions.body);
    assert.deepEqual(body.to, [{ address: 'custom-wedding@example.com' }]);
    assert.equal(body.content.subject, 'Wedding RSVP: Declining Guest - Declined (1 guest)');
  });

  test('sendRsvpAdminNotification handles mixed attending and declining guests', async () => {
    let capturedOptions = null;
    const mockFetch = async (url, options) => {
      capturedOptions = options;
      return { status: 200, text: async () => JSON.stringify({ id: 'msg_mix' }) };
    };

    await sendRsvpAdminNotification(
      {
        email: 'family@example.com',
        attending: ['Alice Doe'],
        declined: ['Bob Doe'],
      },
      dummyEnv,
      mockFetch
    );

    const body = JSON.parse(capturedOptions.body);
    assert.equal(body.content.subject, 'Wedding RSVP: Alice Doe, Bob Doe - Attending (1) & Declined (1)');
    assert.ok(body.content.html.includes('Alice Doe'));
    assert.ok(body.content.html.includes('Bob Doe'));
  });
});
