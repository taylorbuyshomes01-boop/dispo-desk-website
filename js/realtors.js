document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('realtor-form');
  var success = document.getElementById('realtor-success');
  var error = document.getElementById('realtor-error');
  var submit = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    error.hidden = true;
    var webhookUrl = form.dataset.webhookUrl;
    if (!webhookUrl) {
      error.textContent = 'This form is not connected yet. Please try again later.';
      error.hidden = false;
      return;
    }

    var data = {};
    new FormData(form).forEach(function (value, key) { data[key] = value; });
    data.source = 'godispodesk.com/realtors';
    data.submitted_at = new Date().toISOString();
    submit.disabled = true;
    submit.textContent = 'Submitting...';
    fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      form.hidden = true;
      success.classList.add('visible');
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).catch(function () {
      error.textContent = 'We could not send your information. Please try again.';
      error.hidden = false;
    }).finally(function () {
      submit.disabled = false;
      submit.textContent = 'Join the Realtor Network';
    });
  });
});
