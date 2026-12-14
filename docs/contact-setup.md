# Contact delivery setup

The existing public contact address is retained from the privacy notice: `samobrienolinger@gmail.com`. It is not labelled as a monitored inbox until the operator confirms that operational arrangement.

## Settings

Edit `site/contact-config.mjs` only after agreeing:

- the recipient email and who monitors it;
- an accurate reply expectation (for example, `within five business days`, if the operator can support it);
- a real activated HTTPS form-service endpoint;
- the service name and its public privacy information URL.

Set `monitoringConfirmed: true` and supply every form-service setting to activate the form. Until then, the built page offers a direct email link and does not show a pretend submission form. No API key belongs in frontend code.

For Formspree, create/activate a form in the operator’s account, verify its destination inbox, and use its `/f/…` endpoint. A numeric or invented endpoint is not sufficient. Other services must return a CORS-readable JSON acknowledgement (`ok: true`, `success: true`, or `status: "accepted"`) when the request is accepted. If their API uses different semantics, adapt and test `contactReceipt` before activation.

The native POST fallback opens the service’s response page when JavaScript is unavailable. Enhanced submission uses an explicit JSON acknowledgement and handles failure without clearing a person’s entries. A successful response acknowledges receipt by the service; it does not assert final inbox delivery or that someone has read the message.

## Privacy copy before activation

The root privacy-page owner should replace its “Contact demonstration and real email” section. Give it `id="contact"` and describe:

- direct email plus the chosen form provider;
- the submitted fields (optional name/page URL, reply email, category and message);
- the purpose: respond to and manage the enquiry;
- the responsible recipient, provider privacy URL, retention arrangements and actual reply expectation;
- no marketing subscription, no local-storage retention of drafts, and the request to omit sensitive details and attachments.

Do not label the form “private-review”, display an unconfigured endpoint, claim delivery before acknowledgement, or change the public operational status without the operator’s answer.

## Verification

Run `node --test tests/contact-flow.test.js`. These tests use mock transport responses and send no messages. Browser checks should cover native field validation, HTTP acceptance/rejection, network failure, preserving entries, repeated-submit suppression and keyboard focus. Obtain explicit permission before sending any live test enquiry; do not treat mock tests as proof that the destination mailbox receives mail.
