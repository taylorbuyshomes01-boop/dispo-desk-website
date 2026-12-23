/* Dispo Desk — single place for site-wide settings.
   Fill these in before deploying. Nothing else in the site needs editing. */
window.DD_CONFIG = {
  /* Google Analytics 4 measurement ID (looks like G-AB12CD34EF). While it is the
     placeholder below, analytics.js does NOT load gtag, so no junk hits are sent. */
  ga4Id: 'G-S1L57QSTX2',

  /* GoHighLevel inbound-webhook URLs for the three forms that were not connected.
     Format: https://services.leadconnectorhq.com/hooks/<locationId>/webhook-trigger/<triggerId>
     If a value is ever blank, that form shows an honest "not available" message with
     phone/email fallbacks instead of pretending the submission worked. */
  webhooks: {
    realtors: 'https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/a242f234-3eb4-4c2d-8010-c4b564102baf',        /* /realtors  — Realtor Network intake */
    partnerInquiry: 'https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/d246b38a-088e-4a45-9dea-f7a19eefb996',  /* /partner-inquiry — Partner Inquiry */
    proofOfFunds: 'https://services.leadconnectorhq.com/hooks/JWrxhCfzKypakgaWZVom/webhook-trigger/e8536f62-6930-4230-80be-b4c3fc75be56'     /* /deals — Proof of Funds notification */
  },

  /* Fallback contact shown when a form cannot be delivered. */
  contact: { email: 'dispo@lschomeinvestments.org', phone: '470-942-2958' }
};
