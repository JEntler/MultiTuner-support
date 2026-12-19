'use strict';

// Preserve bookmarks from when Support was on the homepage and the product lived at app.html.
function followLegacyLink() {
  if (location.hash === '#support') {
    location.replace('./support.html' + location.search);
  } else if (location.pathname.endsWith('/app.html')) {
    location.replace('./' + location.search + location.hash);
  }
}
followLegacyLink();
window.addEventListener('hashchange', followLegacyLink);
