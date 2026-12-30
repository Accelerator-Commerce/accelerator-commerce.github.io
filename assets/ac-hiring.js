(() => {
  const head = document.getElementById('ac-head');
  if (head && 'ResizeObserver' in window) {
    new ResizeObserver(() => {
      document.documentElement.style.setProperty('--ac-offset', (head.offsetHeight + 12) + 'px');
    }).observe(head);
  }
  if (document.getElementById('inquiry')) {
    // Preserve the query string and any work already entered in the form.
    const hire = head?.querySelector('.ac-hire');
    if (hire) hire.href = '#inquiry';
  } else if (/^\/(shopify-agency-partner|white-label-shopify-development)\/$/.test(location.pathname)) {
    const hire = head?.querySelector('.ac-hire');
    if (hire) hire.href = '/hire-shopify-developer/?client=agency#inquiry';
  }
})();
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link || typeof window.gtag !== 'function') return;

  const placement = link.closest('header, footer, .hero, #contact, #services');
  const params = {
    page_path: location.pathname,
    cta_location: placement?.id || placement?.classList.contains('hero') && 'hero'
      || placement?.localName || 'content'
  };
  if (link.closest('#services article')) {
    window.gtag('event', 'service_click', {...params, service_path: link.pathname + link.hash});
  } else if (link.hasAttribute('data-inquiry')) {
    window.gtag('event', 'project_email_click', params);
  } else if (link.origin === location.origin && link.pathname === '/hire-shopify-developer/') {
    window.gtag('event', 'hire_click', params);
  } else if (link.href === 'https://www.linkedin.com/in/christopherhantis/' || link.href === 'https://github.com/The1987') {
    window.gtag('event', 'profile_click', {
      ...params, profile_network: link.hostname === 'github.com' ? 'github' : 'linkedin'
    });
  }
});