/* /realtors — Realtor Network intake. Posts JSON to the Realtor Network GHL webhook
   (URL in /js/site-config.js -> webhooks.realtors). Never shows success unless the webhook returned 2xx. */
document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('realtor-form');
  if (!form) return;
  var success = document.getElementById('realtor-success');
  var error = document.getElementById('realtor-error');
  var submit = form.querySelector('button[type="submit"]');
  var label = submit.textContent;

  function showError(message, field) {
    error.textContent = message;
    error.hidden = false;
    if (field && field.focus) field.focus();
    else error.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* Lightweight client-side checks on top of the native required/type attributes. */
  function validate() {
    var email = form.elements.email;
    var phone = form.elements.phone;
    var closed = form.elements.novations_closed;
    var firstBad = null;

    Array.prototype.forEach.call(form.elements, function (el) {
      if (el.type === 'text' || el.tagName === 'TEXTAREA') el.value = el.value.trim();
    });

    if (!form.checkValidity()) {
      form.reportValidity();
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value)) { firstBad = email; showError('Please enter a valid email address.', email); }
    else if (phone.value.replace(/\D/g, '').length < 10) { firstBad = phone; showError('Please enter a phone number with at least 10 digits.', phone); }
    else if (closed.value === '' || Number(closed.value) < 0 || !/^\d+$/.test(closed.value)) { firstBad = closed; showError('Please enter how many novations you have closed (0 or more).', closed); }
    return !firstBad;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    error.hidden = true;
    if (!validate()) return;

    var data = {};
    new FormData(form).forEach(function (value, key) { data[key] = value; });
    data.full_name = (data.first_name + ' ' + data.last_name).trim();
    data.source = 'godispodesk.com/realtors';
    data.submitted_at = new Date().toISOString();
    data.notification_subject = 'New Realtor Network Application - ' + data.full_name;

    submit.disabled = true;
    submit.textContent = 'Submitting...';
    var url = (window.DD_CONFIG && window.DD_CONFIG.webhooks && window.DD_CONFIG.webhooks.realtors) || '';

    window.DDForms.postJson(url, data).then(function () {
      form.hidden = true;
      success.classList.add('visible');
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { form: 'realtor_network' });
    }).catch(function (err) {
      console.error('Realtor intake not delivered:', err);
      showError(window.DDForms.errorMessage(err));
    }).then(function () {
      submit.disabled = false;
      submit.textContent = label;
    });
  });
});
