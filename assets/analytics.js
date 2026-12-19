'use strict';

// Load no Google code until explicit opt-in. Never include tuning fragments or query strings.
(() => {
  const control = document.querySelector('#analytics-opt-in');
  if (!control || location.origin !== 'https://multituner.app') return;
  const id = control.dataset.measurement;
  const key = 'multituner-analytics-v1';
  const disabled = 'ga-disable-' + id;
  const canonical = document.querySelector('link[rel="canonical"]').href;
  const status = document.querySelector('#analytics-status');
  let started = false;
  function optedIn() {
    try { return localStorage.getItem(key) === 'yes'; }
    catch { return false; }
  }
  function update(enabled) {
    control.checked = enabled;
    window[disabled] = !enabled;
    if (!enabled) {
      // GA can refresh its cookies as a page unloads. Clean up on the next
      // pageshow too, including cookies scoped to the domain rather than host.
      const present = document.cookie.split('; ').map(pair => pair.split('=')[0]);
      for (const name of ['_ga', '_ga_' + id.slice(2)]) {
        if (!present.includes(name)) continue;
        const expiry = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
        document.cookie = expiry;
        document.cookie = expiry + '; Domain=' + location.hostname;
      }
      // Remove the running third-party script and its listeners on withdrawal.
      if (started) location.reload();
      return;
    }
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {
      page_location: canonical, page_referrer: '',
      cookie_domain: 'none', cookie_flags: 'SameSite=Lax;Secure',
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    document.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (control.checked && link && link.hostname === 'apps.apple.com' &&
          link.pathname.endsWith('/id6827198166')) {
        gtag('event', 'app_store_click', {page_location: canonical});
      }
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }
  control.closest('div').hidden = false;
  control.addEventListener('change', () => {
    status.textContent = '';
    try {
      if (control.checked) localStorage.setItem(key, 'yes');
      else localStorage.removeItem(key);
    } catch {
      status.textContent = 'Your browser blocked storage. Analytics is off for this page.';
      update(false);
      return;
    }
    update(control.checked);
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) update(optedIn());
  });
  window.addEventListener('pageshow', () => update(optedIn()));
})();
