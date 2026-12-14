import test from 'node:test';
import assert from 'node:assert/strict';
import {contactReceipt, submitContactMessage, ContactSubmissionError} from '../assets/js/contact.js';
import {renderContactPage} from '../site/contact.mjs';

const configured = {
  email: 'recipient@example.org',
  monitoringConfirmed: true,
  replyWindow: 'within five business days',
  endpoint: 'https://formspree.io/f/example',
  providerName: 'Formspree',
  providerPrivacyUrl: 'https://formspree.io/legal/privacy-policy/',
};

test('contact fallback publishes a real email route without a fake submit action or reply promise', () => {
  const page = renderContactPage({...configured, endpoint: null, monitoringConfirmed: false, replyWindow: null});
  assert.match(page.body, /mailto:recipient@example\.org/);
  assert.doesNotMatch(page.body, /id="contact-form"|Send message<|within five business days|monitored inbox/);
});

test('form cannot activate without agreed monitoring, expectations and provider information', () => {
  assert.throws(() => renderContactPage({...configured, monitoringConfirmed: false}), /confirmed monitored inbox/);
  assert.throws(() => renderContactPage({...configured, replyWindow: null}), /reply window/);
  assert.throws(() => renderContactPage({...configured, providerPrivacyUrl: null}), /provider privacy/);
  assert.throws(() => renderContactPage({...configured, endpoint: 'http://example.org/contact'}), /HTTPS/);
});

test('configured contact page supports native posting and explains the processing destination', () => {
  const page = renderContactPage(configured);
  assert.match(page.body, /action="https:\/\/formspree\.io\/f\/example" method="post"/);
  assert.match(page.body, /Your message and reply address go to Formspree/);
  assert.match(page.body, /within five business days/);
  assert.match(page.body, /name="message" minlength="10" maxlength="10000" required/);
  assert.match(page.body, /<noscript>/);
});

test('a successful HTTP response alone is not treated as a receipt', () => {
  assert.throws(() => contactReceipt({ok: true, status: 200}, {}), ContactSubmissionError);
  assert.throws(() => contactReceipt({ok: true, status: 200}, {ok: false}), ContactSubmissionError);
  assert.deepEqual(contactReceipt({ok: true, status: 202}, {ok: true, id: 'receipt-123'}), {accepted: true, reference: 'receipt-123'});
});

test('provider rejection and rate limits cannot create success receipts', () => {
  assert.throws(() => contactReceipt({ok: false, status: 422}, {ok: true}), error => error.code === 'validation');
  assert.throws(() => contactReceipt({ok: false, status: 429}, {ok: true}), error => error.code === 'rate-limit');
  assert.throws(() => contactReceipt({ok: false, status: 503}, null), error => error.code === 'service');
});

test('contact transport posts only the supplied form data without cookies and accepts a service acknowledgement', async () => {
  const data = new FormData();
  data.set('message', 'A test correction');
  let request;
  const receipt = await submitContactMessage(configured.endpoint, data, {fetchImpl: async (url, options) => {
    request = {url, options};
    return {ok: true, status: 200, json: async () => ({ok: true})};
  }});
  assert.equal(request.url, configured.endpoint);
  assert.equal(request.options.method, 'POST');
  assert.equal(request.options.body, data);
  assert.equal(request.options.credentials, 'omit');
  assert.equal(request.options.headers.Accept, 'application/json');
  assert.equal(receipt.accepted, true);
});

test('offline or unreadable success responses keep receipt unconfirmed', async () => {
  await assert.rejects(submitContactMessage(configured.endpoint, new FormData(), {fetchImpl: async () => {throw new TypeError('offline');}}), error => error.code === 'network');
  await assert.rejects(submitContactMessage(configured.endpoint, new FormData(), {fetchImpl: async () => ({ok: true, status: 200, json: async () => {throw new SyntaxError('not JSON');}})}), error => error.code === 'unconfirmed');
});
