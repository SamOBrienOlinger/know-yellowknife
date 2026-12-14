export class ContactSubmissionError extends Error {
  constructor(message, code = 'unconfirmed') {
    super(message);
    this.name = 'ContactSubmissionError';
    this.code = code;
  }
}

function checkedEndpoint(endpoint) {
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new ContactSubmissionError('The contact service is not configured correctly. Please use the email address instead.', 'configuration');
  }
  return url.href;
}

export function contactReceipt(response, payload) {
  if (!response.ok) {
    if (response.status === 429) throw new ContactSubmissionError('The contact service is busy. Please wait a little before retrying, or use the email address instead.', 'rate-limit');
    if ([400, 422].includes(response.status)) throw new ContactSubmissionError('The contact service could not accept these details. Check your email and message, then try again or use the email address instead.', 'validation');
    throw new ContactSubmissionError('A receipt could not be confirmed by the contact service. Try again later, or use the email address instead.', 'service');
  }
  if (!payload || typeof payload !== 'object' || !(payload.ok === true || payload.success === true || payload.status === 'accepted')) {
    throw new ContactSubmissionError('The contact service returned no readable receipt. Your message is still here; you can retry or use the email address instead.', 'unconfirmed');
  }
  const rawReference = payload.reference ?? payload.id ?? null;
  return {
    accepted: true,
    reference: typeof rawReference === 'string' || typeof rawReference === 'number'
      ? String(rawReference).trim().slice(0, 120) || null
      : null,
  };
}

export async function submitContactMessage(endpoint, formData, {fetchImpl = globalThis.fetch, signal} = {}) {
  const url = checkedEndpoint(endpoint);
  let response;
  try {
    response = await fetchImpl(url, {
      method: 'POST',
      headers: {Accept: 'application/json'},
      body: formData,
      credentials: 'omit',
      redirect: 'error',
      signal,
    });
  } catch (error) {
    const message = error?.name === 'AbortError'
      ? 'The receipt request timed out. Your message may have reached the service, but no receipt was confirmed. Your entries are still here.'
      : 'A receipt could not be confirmed. Check your connection, then try again or use the email address instead. Your entries are still here.';
    throw new ContactSubmissionError(message, 'network');
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    // Interpret HTTP errors even when the provider returned an HTML error page.
    if (!response.ok) return contactReceipt(response, null);
    throw new ContactSubmissionError('The contact service returned no readable receipt. Your entries are still here; you can retry or use the email address instead.', 'unconfirmed');
  }
  return contactReceipt(response, payload);
}

export function enhanceContactForm(document, {fetchImpl = globalThis.fetch, timeoutMs = 20000} = {}) {
  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');
  const submit = form?.querySelector('[data-contact-submit]');
  if (!form || !status || !submit) return;
  let sending = false;
  const showStatus = (message, isError = false) => {
    status.textContent = message;
    status.hidden = false;
    status.classList.toggle('error', isError);
    status.focus();
  };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    if (form.elements.namedItem('_gotcha')?.value) {
      showStatus('This message could not be submitted. Please use the email address instead.', true);
      return;
    }
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const submittedData = new FormData(form);
    const fields = [...form.querySelectorAll('input, select, textarea')].map(field => ({field, disabled: field.disabled}));
    sending = true;
    // Freeze the submitted version so a later receipt cannot erase unsent edits.
    fields.forEach(({field}) => { field.disabled = true; });
    submit.disabled = true;
    submit.textContent = 'Sending…';
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your message. Please keep this page open for the receipt.';
    status.hidden = false;
    status.classList.remove('error');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const receipt = await submitContactMessage(form.action, submittedData, {fetchImpl, signal: controller.signal});
      const provider = form.dataset.provider || 'The contact service';
      const reference = receipt.reference ? ` Receipt reference: ${receipt.reference}.` : '';
      form.reset();
      showStatus(`${provider} received your message.${reference} This confirms receipt by the service, not that someone has read it. Reply expectations are shown with the direct email address.`);
    } catch (error) {
      showStatus(error instanceof ContactSubmissionError ? error.message : 'A receipt could not be confirmed. Your entries are still here. Please use the email address instead.', true);
    } finally {
      clearTimeout(timer);
      sending = false;
      fields.forEach(({field, disabled}) => { field.disabled = disabled; });
      submit.disabled = false;
      submit.textContent = 'Send message';
      form.removeAttribute('aria-busy');
    }
  });
}

if (typeof document !== 'undefined') enhanceContactForm(document);
