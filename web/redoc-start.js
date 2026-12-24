/*
  Starts ReDoc once its script has arrived. scripts/prepare-html.mjs makes that
  script load in the background, so the page can be read before then.

  ReDoc expects its HTML exactly as built. Scripts that change it, or that rely
  on ReDoc's own listeners, wait for docsReady(callback).
*/
(function () {
  'use strict';

  var root = document.getElementById('redoc');
  var bundle = document.getElementById('redoc-bundle');
  var waiting = [];
  var ready = false;

  // Older browsers don't turn the intro extras into a shadow root by themselves.
  var extras = root.querySelector('template[shadowrootmode]');
  if (extras) {
    extras.parentElement.attachShadow({ mode: 'open' }).appendChild(extras.content);
    extras.remove(); // ReDoc expects its HTML without it
  }

  window.docsReady = function (callback) {
    if (ready) {
      callback();
    } else {
      waiting.push(callback);
    }
  };

  function finish() {
    if (ready) {
      return;
    }
    ready = true;
    root.setAttribute('data-ready', '');
    waiting.forEach(function (callback) {
      callback();
    });
  }

  // A scroll while ReDoc is taking over the page makes it pick the current sidebar
  // item too early, and then the item is never highlighted. ReDoc looks at the
  // position by itself when it is done.
  window.addEventListener('scroll', function (event) {
    if (!ready && root.hasAttribute('data-started')) {
      event.stopImmediatePropagation();
    }
  }, true);

  function start() {
    // When ReDoc has taken over the page it moves the sidebar below the header.
    // That is the first thing it changes, and the sign that it is done.
    var observer = new MutationObserver(function () {
      var menu = root.querySelector('.menu-content');
      if (menu && menu.style.top !== '0px') {
        observer.disconnect();
        finish();
      }
    });
    observer.observe(root, { attributes: true, attributeFilter: ['style'], childList: true, subtree: true });
    // From here ReDoc allows for the header itself when it scrolls to a section.
    root.setAttribute('data-started', '');
    try {
      window.Redoc.hydrate(__redoc_state, root); // eslint-disable-line no-undef
    } catch (err) {
      observer.disconnect();
      root.removeAttribute('data-started'); // so links stay ordinary links
      finish();
      throw err;
    }
  }

  if (window.Redoc) {
    start();
  } else if (bundle) {
    bundle.addEventListener('load', start);
    // The script can fail before this one runs, too early to hear its error event.
    // The page's own load event always comes later. It still works as a document.
    window.addEventListener('load', function () {
      if (!window.Redoc) {
        finish();
      }
    });
  }
})();
