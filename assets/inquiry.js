(() => {
  // Public configuration only. Enable after deploying and testing the Worker.
  const settings = {siteKey:'', intro:'', paid:''};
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
    const fields = new FormData(form);
    const {client, intent, email, message, fax} = Object.fromEntries(fields);
    if (fax || message.trim().length < 10) {
      status.textContent = 'Please describe the project in at least 10 characters.';
      return;
    }
    if (!settings.siteKey) {
      const subject = encodeURIComponent(client + ' / ' + intent);
      const body = encodeURIComponent('Contact: ' + email + '\n\n' + message.trim());
      status.textContent = 'Send the draft in your email app. If it doesn’t open, copy your details to help@acceleratorcommerce.com.';
      track('inquiry_draft', intent);
      location.href = 'mailto:help@acceleratorcommerce.com?subject=' + subject + '&body=' + body;
      return;
    }
    const token = fields.get('cf-turnstile-response');
    if (!token) {
      status.textContent = 'Complete the security check or email help@acceleratorcommerce.com.';
      return;
    }
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const response = await fetch('/api/inquiry', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({client,intent,email,message,fax,token}), signal:AbortSignal.timeout(25000)
      });
      if (response.status === 204) {
        track('generate_lead', intent);
        form.reset();
        updateSummary();
        status.textContent = 'Request accepted. I’ll reply within 24 hours.';
      } else {
        status.textContent = response.status === 429 ? 'Please wait a minute before retrying.' :
          'Unable to confirm delivery. Email help@acceleratorcommerce.com.';
      }
    } catch {
      status.textContent = 'Unable to confirm delivery. Email help@acceleratorcommerce.com.';
    } finally {
      button.disabled = false;
      window.turnstile?.reset();
    }
  });
  if (settings.siteKey) {
    button.textContent = 'Send inquiry';
    const box = document.querySelector('#challenge');
    box.className = 'cf-turnstile';
    box.dataset.sitekey = settings.siteKey;
    box.dataset.action = 'inquiry';
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.onerror = () => {
      status.textContent = 'Security check unavailable. Use the webmail option to copy your inquiry.';
      document.getElementById('manual').open = true;
    };
    document.head.append(script);
  }
  form.hidden = false;
})();