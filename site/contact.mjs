import contactConfig from './contact-config.mjs';

const escape = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

function httpsUrl(value, label) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error(`${label} must use HTTPS without embedded credentials.`);
  return url.href;
}

export function renderContactPage(config = contactConfig) {
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(config.email || '')) throw new Error('A valid public contact email is required.');
  const email = escape(config.email);
  const emailHref = `mailto:${encodeURIComponent(config.email).replace(/%40/g, '@')}?subject=Know%20Yellowknife%20feedback`;
  const formEnabled = Boolean(config.endpoint);
  let endpoint;
  let providerPrivacy;
  if (formEnabled) {
    if (!config.monitoringConfirmed || !config.replyWindow || !config.providerName || !config.providerPrivacyUrl) {
      throw new Error('Form activation requires a confirmed monitored inbox, reply window, provider name and provider privacy URL.');
    }
    endpoint = httpsUrl(config.endpoint, 'Contact endpoint');
    providerPrivacy = httpsUrl(config.providerPrivacyUrl, 'Contact provider privacy URL');
  }
  const responseExpectation = config.monitoringConfirmed && config.replyWindow
    ? `<p>We aim to reply ${escape(config.replyWindow)}. If we need longer to investigate, we will let you know.</p>`
    : '<p>A reply timeframe has not yet been published. Sending an email does not create an immediate acknowledgement from this website.</p>';
  const emailPanel = `<aside class="contact-details card" aria-labelledby="email-contact-heading"><p class="eyebrow">Direct email</p><h2 id="email-contact-heading">Contact the project</h2><p><a class="text-link" href="${emailHref}">${email}</a></p><p>Send a correction, describe an accessibility barrier, or ask about the project. Include the page address and what needs attention.</p>${responseExpectation}<p class="small-note">This link opens your email app. Review and send your message there; opening the app does not send it.</p></aside>`;
  const form = formEnabled ? `
    <section class="form-shell" aria-labelledby="message-heading">
      <h2 id="message-heading">Send a message</h2>
      <p>Your message and reply address go to ${escape(config.providerName)} to process the enquiry for this project. <a href="${escape(providerPrivacy)}" target="_blank" rel="noopener noreferrer">${escape(config.providerName)} privacy information <span class="sr-only">(opens in a new tab)</span></a>.</p>
      <form id="contact-form" action="${escape(endpoint)}" method="post" data-provider="${escape(config.providerName)}" aria-describedby="contact-privacy-note">
        <div class="form-grid">
          <div class="field"><label for="name">Name <span class="field-help">(optional)</span></label><input id="name" name="name" autocomplete="name" maxlength="120"></div>
          <div class="field"><label for="email">Your email</label><input id="email" name="email" type="email" autocomplete="email" maxlength="254" required aria-describedby="email-help"><p id="email-help" class="field-help">We use this address to reply to your enquiry.</p></div>
          <div class="field full"><label for="category">What can we help with?</label><select id="category" name="category" required><option value="">Choose a topic</option><option>Content correction</option><option>Accessibility feedback</option><option>Technical problem</option><option>Partnership or general enquiry</option></select></div>
          <div class="field full"><label for="page">Page address <span class="field-help">(optional)</span></label><input id="page" name="page" type="url" inputmode="url" autocomplete="url" placeholder="https://know-yellowknife.socialfabricsoftware.com/" maxlength="1000"><p class="field-help">Paste the page where you noticed the issue.</p></div>
          <div class="field full"><label for="message">Your message</label><textarea id="message" name="message" minlength="10" maxlength="10000" required aria-describedby="message-help"></textarea><p id="message-help" class="field-help">At least 10 characters. Describe the issue and any change that would help.</p></div>
          <div class="honeypot" aria-hidden="true"><label for="company">Leave this field empty</label><input id="company" name="_gotcha" tabindex="-1" autocomplete="off"></div>
        </div>
        <p id="contact-privacy-note" class="small-note">Please leave out sensitive personal information and attachments. Your enquiry is used to respond and handle the issue, not to subscribe you to updates. <a href="privacy.html#contact">How contact information is handled</a>.</p>
        <button class="button" type="submit" data-contact-submit>Send message</button>
        <p id="form-status" class="status-message" role="status" aria-live="polite" aria-atomic="true" tabindex="-1" hidden></p>
        <noscript><p class="small-note">Submitting opens ${escape(config.providerName)}’s response page. Look for its receipt confirmation; the message has not been received merely because the form was completed.</p></noscript>
      </form>
    </section>` : '';
  const readinessNote = formEnabled ? '' : '<p class="notice">Use the direct email address below for a real enquiry. There is no on-site message submission at present.</p>';
  return {
    title: 'Contact and corrections',
    description: 'Report a correction or accessibility barrier, or contact the independent Know Yellowknife project.',
    body: `<section class="page-intro"><div class="container"><p class="eyebrow">Contact and corrections</p><h1>Help make this guide better</h1><p class="lede">Tell us what needs correcting, what made a page difficult to use, or what would help you learn and explore.</p></div></section><section class="section"><div class="container contact-layout">${readinessNote}${emailPanel}${form}</div></section>`,
    scripts: ['assets/js/contact.js'],
  };
}

export default renderContactPage();
