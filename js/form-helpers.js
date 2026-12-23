/* Shared helpers for forms that post JSON to a GoHighLevel inbound webhook. */
(function () {
  'use strict';
  var cfg = window.DD_CONFIG || {};
  var contact = cfg.contact || {};

  function isWebhook(url) {
    return typeof url === 'string' && /^https:\/\/services\.leadconnectorhq\.com\/hooks\/[\w-]+\/webhook-trigger\/[\w-]+$/.test(url);
  }

  function fallbackText() {
    return 'Please email ' + (contact.email || 'dispo@lschomeinvestments.org') +
      ' or call/text ' + (contact.phone || '470-942-2958') + ' and we will take it from there.';
  }

  /* POST JSON; resolves only on a 2xx response, rejects otherwise (so callers never show fake success). */
  function postJson(url, payload) {
    if (!isWebhook(url)) {
      return Promise.reject(new Error('not-configured'));
    }
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res;
    });
  }

  function errorMessage(err) {
    if (err && err.message === 'not-configured') {
      return 'This form is temporarily unavailable and your information was NOT sent. ' + fallbackText();
    }
    return 'We could not send your information, so it was NOT submitted. Please check your connection and try again. ' + fallbackText();
  }

  window.DDForms = { isWebhook: isWebhook, postJson: postJson, errorMessage: errorMessage, fallbackText: fallbackText };
}());
