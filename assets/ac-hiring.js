document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || typeof window.gtag !== 'function') return;
  if (link.hasAttribute('data-inquiry')) {
    window.gtag('event', 'project_email_click', {page_path: location.pathname});
  } else if (link.pathname === '/hire-shopify-developer/') {
    window.gtag('event', 'hire_click', {page_path: location.pathname});
  }
});