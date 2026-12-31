(() => {
  const settings = {intro:'', paid:''};
  const form = document.querySelector('#brief');
  if (new URLSearchParams(location.search).get('client') === 'agency') {
    const agency = [...form.elements.client.options].find(option => option.value === 'Agency');
    if (agency) agency.defaultSelected = true;
    form.elements.client.value = 'Agency';
  }
  const status = document.querySelector('#feedback');
  const button = form.querySelector('button');
  const summary = document.getElementById('summary');
  function updateSummary() {
    const {client, intent, email, message} = form.elements;
    summary.value = client.value + ' / ' + intent.value + '\nContact: ' + email.value + '\n\n' + message.value.trim();
  }
  form.addEventListener('input', updateSummary);
  document.getElementById('manual').addEventListener('toggle', updateSummary);
  document.getElementById('copy-brief').addEventListener('click', async () => {
    updateSummary();
    try {
      await navigator.clipboard.writeText(summary.value);
      status.textContent = 'Copied. Paste into your email and send to help@acceleratorcommerce.com.';
    } catch {
      summary.select();
      status.textContent = 'Copy the selected text into your email.';
    }
  });
  const track = (name, intent) => {
    if (typeof window.gtag === 'function') window.gtag('event', name, {
      inquiry_type:intent, client_type:form.elements.client.value
    });
  };
  for (const id of ['intro','paid']) {
    const link = document.getElementById(id);
    if (/^https:\/\/cal\.com\/[\w-]+\/[\w-]+\/?$/.test(settings[id])) {
      link.href = settings[id];
      link.textContent = id === 'intro' ? 'Book a free introduction ↗' : 'Book a $150 consultation ↗';
    }
    link.addEventListener('click', () => track(link.protocol === 'mailto:' ?
      'consultation_request_click' : 'booking_click', id));
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    const {client, intent, email, message, _honey} = Object.fromEntries(new FormData(form));
    if (_honey) return;
    if (message.trim().length < 10) {
      status.textContent = 'Please describe the project in at least 10 characters.';
      return;
    }
    button.disabled = true;
    status.textContent = 'Sending…';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    let accepted = false;
    try {
      const response = await fetch('https://formsubmit.co/ajax/help@acceleratorcommerce.com', {
        method: 'POST',
        headers: {'Content-Type':'application/json', Accept:'application/json'},
        signal: controller.signal,
        body: JSON.stringify({
          client, intent, email: email.trim(), message: message.trim(), _honey,
          _subject: 'Accelerator Commerce inquiry: ' + client + ' / ' + intent
        })
      });
      if (response.status === 429) {
        status.textContent = 'Please wait a minute before retrying or use the email option below.';
        document.getElementById('manual').open = true;
        return;
      }
      if (!response.ok) throw new Error('Request rejected');
      const result = await response.json();
      if ((result.success !== true && result.success !== 'true') ||
          /activat|confirm your email/i.test(result.message || '')) {
        throw new Error('Submission unconfirmed');
      }
      accepted = true;
    } catch {
      updateSummary();
      document.getElementById('manual').open = true;
      status.textContent = 'Unable to confirm submission. Your details are still here. You can email help@acceleratorcommerce.com directly.';
    } finally {
      clearTimeout(timer);
      button.disabled = false;
    }
    if (accepted) {
      status.textContent = 'Inquiry accepted. I’ll reply within 24 hours.';
      try {
        track('generate_lead', intent);
      } finally {
        form.reset();
        updateSummary();
        document.getElementById('manual').open = false;
      }
    }
  });
  form.hidden = false;
})();
