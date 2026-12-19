'use strict';

(() => {
  if (location.origin !== 'https://multituner.app') return;
  const id = document.currentScript.dataset.measurement;
  if (!id) return; // The previous cached HTML used the footer control for configuration.
  const canonical = document.querySelector('link[rel="canonical"]').href;
  const disableKey = 'ga-disable-' + id;
  const preference = 'multituner-analytics-disabled';
  const button = document.querySelector('#analytics-preference');
  const status = document.querySelector('#analytics-status');
  const browserOptOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  let started = false;

  function isDisabled() {
    if (browserOptOut) return true;
    try { return localStorage.getItem(preference) === 'yes'; }
    catch { return true; }
  }

  function clearCookies() {
    // A tag can refresh its cookies during pagehide. Check again on pageshow.
    const present = document.cookie.split('; ').map(pair => pair.split('=')[0]);
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      if (!present.includes(name)) continue;
      const expiry = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
      document.cookie = expiry;
      document.cookie = expiry + '; Domain=' + location.hostname;
    }
  }

  function sync() {
    const disabled = isDisabled();
    window[disableKey] = disabled;
    if (button) {
      button.hidden = browserOptOut;
      button.textContent = disabled ? 'Turn analytics back on' : 'Turn off website analytics';
      status.textContent = browserOptOut ? 'Your browser has disabled analytics.' :
        disabled ? 'Website analytics is off in this browser.' : '';
    }
    if (disabled) {
      clearCookies();
      if (started) location.reload();
      return;
    }
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    // A region-specific default takes precedence over the global fallback.
    gtag('consent', 'default', {region: ['US'], analytics_storage: 'granted'});
    gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {
      page_location: canonical, page_referrer: '',
      cookie_flags: 'SameSite=Lax;Secure',
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    document.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!window[disableKey] && link && link.hostname === 'apps.apple.com' &&
          link.pathname.endsWith('/id6827198166')) {
        gtag('event', 'app_store_click', {page_location: canonical});
      }
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }

  button?.addEventListener('click', () => {
    try {
      if (isDisabled()) localStorage.removeItem(preference);
      else localStorage.setItem(preference, 'yes');
    } catch {
      window[disableKey] = true;
      clearCookies();
      status.textContent = 'Analytics is off for this page. Your browser blocked saving the preference.';
      return;
    }
    sync();
  });
  window.addEventListener('storage', event => {
    if (event.key === preference || event.key === null) sync();
  });
  window.addEventListener('pageshow', sync);
  sync();
})();
